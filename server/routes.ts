import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api, ws } from "@shared/routes";
import { runScraper } from "./scraper";
import { z } from "zod";
import { Server as SocketIOServer } from "socket.io";

export async function registerRoutes(httpServer: Server, app: Express): Promise<Server> {
  const io = new SocketIOServer(httpServer, {
    cors: { origin: "*" }
  });

  io.on("connection", (socket) => {
    socket.on("register_worker", async (data) => {
      try {
        // Flexibility for different client registration data
        const hostInfo = data.hostInfo || { host: data.host || "remote-worker", os: data.os || "unknown" };
        await storage.upsertWorker(socket.id, hostInfo);
        console.log(`Worker registered: ${socket.id}`);
        // Notify frontend that workers list changed
        io.emit("workers_update");
      } catch (err) {
        console.error("Worker registration error:", err);
      }
    });

    socket.on("worker_heartbeat", async () => {
      await storage.updateWorkerStatus(socket.id, "online");
    });

    socket.on("worker_progress", async (data) => {
      try {
        // Broaden validation or accept flexible data structure from user's local worker
        const extractionId = data.extractionId || data.session_id;
        const progresso = data.progresso || data.num_downloads || 0;
        const mensagem = data.mensagem || data.message;

        if (!extractionId) {
          console.error("Worker progress error: Missing extractionId/session_id");
          return;
        }

        const extraction = await storage.getExtraction(Number(extractionId));
        if (extraction) {
          const logEntry = `[${new Date().toISOString()}] ${mensagem}`;
          const logs = [...(extraction.logs || []), logEntry];
          
          await storage.updateExtraction(Number(extractionId), {
            progress: progresso,
            logs
          });

          // Broadcast to all clients for real-time update
          io.emit("extraction_update", {
            id: Number(extractionId),
            progress: progresso,
            newLog: logEntry,
            status: "processing"
          });
        }
      } catch (err) {
        console.error("Worker progress error:", err);
      }
    });

    socket.on("worker_done", async (data) => {
      try {
        const extractionId = data.extractionId || data.session_id;
        const totalBaixado = data.totalBaixado || data.num_downloads || 0;

        if (!extractionId) {
          console.error("Worker done error: Missing extractionId/session_id");
          return;
        }

        await storage.updateExtraction(Number(extractionId), {
          status: "completed",
          progress: totalBaixado
        });

        io.emit("extraction_update", {
          id: Number(extractionId),
          progress: totalBaixado,
          status: "completed",
          newLog: `[${new Date().toISOString()}] Extração finalizada com sucesso. Status: Concluído.`
        });
        
        console.log(`Job ${extractionId} completed by worker ${socket.id}. Worker remains online.`);
      } catch (err) {
        console.error("Worker done error:", err);
      }
    });

    socket.on("disconnect", async () => {
      console.log(`Worker disconnected: ${socket.id}`);
      await storage.updateWorkerStatus(socket.id, "offline");
    });
  });

  // Periodically clean up stale workers (heartbeat check)
  setInterval(async () => {
    try {
      const onlineWorkers = await storage.listOnlineWorkers();
      const now = new Date().getTime();
      const timeout = 30000; // 30 seconds stale timeout

      for (const worker of onlineWorkers) {
        if (worker.lastSeen && (now - new Date(worker.lastSeen).getTime() > timeout)) {
          console.log(`Worker ${worker.sid} timed out, setting offline`);
          await storage.updateWorkerStatus(worker.sid, "offline");
        }
      }
    } catch (err) {
      console.error("Worker cleanup error:", err);
    }
  }, 10000); // Check every 10 seconds

  app.post(api.extractions.create.path, async (req, res) => {
    try {
      const input = api.extractions.create.input.parse(req.body);
      const extraction = await storage.createExtraction(input);
      
      const onlineWorkers = await storage.listOnlineWorkers();
      if (onlineWorkers.length > 0) {
        // Delegate to first available worker
        const worker = onlineWorkers[0];
        io.to(worker.sid).emit("start_job", {
          extractionId: extraction.id,
          startDate: input.startDate,
          endDate: input.endDate,
          filtro: [
            "form-filtroAcss-dlgFilterPrefs-tableUser-8-j_idt364",
            "form-filtroAcss-dlgFilterPrefs-tableUser-9-j_idt364"
          ]
        });
        await storage.updateExtraction(extraction.id, { workerSid: worker.sid, status: "processing" });
      } else {
        // Fallback to local server
        runScraper(extraction.id, input.startDate, input.endDate).catch(err => console.error("Scraper failed to start", err));
      }

      res.status(201).json(extraction);
    } catch (err: any) {
       if (err instanceof z.ZodError) {
          res.status(400).json({ message: err.errors[0].message });
       } else {
          console.error(err);
          res.status(500).json({ message: "Internal Server Error" });
       }
    }
  });

  app.get(api.extractions.get.path, async (req, res) => {
    const extraction = await storage.getExtraction(Number(req.params.id));
    if (!extraction) return res.status(404).json({ message: "Not found" });
    res.json(extraction);
  });

  app.get(api.extractions.list.path, async (req, res) => {
    const list = await storage.listExtractions();
    res.json(list);
  });

  app.get(api.workers.list.path, async (req, res) => {
    const list = await storage.listOnlineWorkers();
    res.json(list);
  });

  // Endpoint to download the local client script
  app.get("/api/download/worker", (req, res) => {
    const clientScript = `
import socketio
import os
import time
import threading
from datetime import datetime

sio = socketio.Client()
SERVER_URL = os.getenv('SERVER_URL', 'https://' + os.getenv('REPL_SLUG', '') + '.' + os.getenv('REPL_OWNER', '') + '.repl.co')

@sio.event
def connect():
    print('Connected to server')
    sio.emit('register_worker', {'hostInfo': {'os': os.name, 'host': os.getenv('COMPUTERNAME', 'local-pc')}})
    
    # Start heartbeat thread
    def send_heartbeat():
        while sio.connected:
            sio.emit('worker_heartbeat', {})
            time.sleep(15)
    
    thread = threading.Thread(target=send_heartbeat, daemon=True)
    thread.start()

@sio.on('start_job')
def on_start_job(data):
    print('Received job:', data)
    extraction_id = data.get('extractionId')
    
    # Simulate work
    for i in range(1, 11):
        time.sleep(1)
        sio.emit('worker_progress', {
            'extractionId': extraction_id,
            'mensagem': f'Local processing step {i}/10',
            'progresso': i,
            'numDownloads': i
        })
    
    sio.emit('worker_done', {
        'extractionId': extraction_id,
        'totalBaixado': 10
    })

if __name__ == '__main__':
    print('Connecting to', SERVER_URL)
    sio.connect(SERVER_URL, transports=['websocket'])
    sio.wait()
    `.trim();
    res.setHeader("Content-Type", "text/x-python");
    res.setHeader("Content-Disposition", "attachment; filename=client_local.py");
    res.send(clientScript);
  });

  return httpServer;
}
