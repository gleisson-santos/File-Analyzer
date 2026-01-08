import socketio
import os
import time
import threading
from datetime import datetime

# Socket.IO client
sio = socketio.Client()

SERVER_URL = os.getenv('SERVER_URL', 'https://replit.com/@glfx20/File-Analyzer')

# Import local automation functions (assumes running in the project folder)
# Ajuste o import se o arquivo estiver em outro local
try:
    from funcoes import gerar_datas, definitiva
except Exception:
    # fallback when module not found
    def gerar_datas(a, b):
        from datetime import datetime, timedelta
        formato_data = '%d/%m/%Y'
        data_inicio = datetime.strptime(a, formato_data)
        data_fim = datetime.strptime(b, formato_data)
        datas = []
        delta = timedelta(days=1)
        while data_inicio <= data_fim:
            datas.append(data_inicio)
            data_inicio += delta
        return datas
    
    def definitiva(filtro, datas, progress_callback=None):
        # placeholder - user should keep their local funcoes.py and import it
        if progress_callback:
            progress_callback('Iniciando (placeholder)')
        time.sleep(1)
        if progress_callback:
            progress_callback('Concluído (placeholder)')


@sio.event
def connect():
    print('Conectado ao servidor')
    # Register as worker
    sio.emit('register_worker', {'host': os.getenv('COMPUTERNAME', 'local-pc')})


@sio.event
def disconnect():
    print('Desconectado do servidor')


@sio.on('start_job')
def on_start_job(data):
    print('Recebido job:', data.keys())
    session_id = data.get('session_id')
    filtro = data.get('filtro')
    datas = data.get('datas', [])

    # Convert datas strings to datetime objects if needed
    from datetime import datetime
    dt_list = [datetime.strptime(d, '%d/%m/%Y') for d in datas]

    # run in background thread to avoid blocking socket
    t = threading.Thread(target=run_job, args=(session_id, filtro, dt_list))
    t.start()


def run_job(session_id, filtro, datas):
    total_downloads = 0
    def progress_cb(msg):
        nonlocal total_downloads
        print('PROGRESS:', msg)
        # You may parse msg to increment download count, or implement hooks in your definitiva
        sio.emit('worker_progress', {
            'session_id': session_id,
            'mensagem': msg,
            'progresso': total_downloads,
            'num_downloads': total_downloads
        })

    try:
        # Call user's local definitiva (adapt signature if needed)
        definitiva(filtro, datas)
        # If your definitiva updates globals, you can compute total_downloads here
        sio.emit('worker_done', {
            'session_id': session_id,
            'total_baixado': total_downloads
        })
    except Exception as e:
        sio.emit('worker_progress', {
            'session_id': session_id,
            'mensagem': f'ERRO: {str(e)}',
            'progresso': 0,
            'num_downloads': total_downloads
        })


if __name__ == '__main__':
    print('Conectando em', SERVER_URL)
    sio.connect(SERVER_URL, transports=['websocket'])
    sio.wait()
