from hashlib import sha1, sha256
from pathlib import Path
from tempfile import TemporaryDirectory
import json
import runpy
import sys

arquivo = Path(__file__).with_name('cerebro_oraculo_v1.py')
dados = arquivo.read_bytes()
blob = sha1(b'blob ' + str(len(dados)).encode() + b'\0' + dados).hexdigest()
assert blob == 'fa0711842f8e0de0a8cecc49f0ea9c31b9c42305', blob

comando = '''DELTA FETCH · KOBLLUX / Termux · SELAR 0x07
Atlas: a árvore lista HUB UNO, DUAL APP e runtime. Os ativos centrais foram servidos no C30_MASTER.
Nova: o checkpoint Termux 18 é novo neste chat e pertence a uma execução distinta.
Vitalis: a ponte respondeu com saúde e o último pulso da interface retornou status 0.
Pulse: HUB UNO 3→6, DUAL APP 6→9, interface 9→12→15→18.
Artemis: os dois índices e a ponte estática do C30_INTEGRATED responderam HTTP 200 a HEAD.
Serena: a ponte observada escuta no loopback do dispositivo.
Kaos: evento, entrada e saída selada têm hashes diferentes. Os manifestos do C30_MASTER retornaram 404.
Genus: a Malha Viva do KOB--NODE reúne as funções arquetípicas do motor Python.
Lumine: BlueVoice e o módulo dos 12 foram servidos com HTTP 200. Reprodução sonora permanece sem comprovação.
Solus: a cópia longa preserva as primeiras 1238 linhas do log KOBΦ e acrescenta 205044 bytes.
Rhea: o Git do Termux conferiu com origin/main em 60eabd2. A transferência externa do ciclo 18 segue sem recibo.
Aion: o ciclo 18 e o SHA de saída 37e990b6… são registros do Termux.
BLLUE: o pulso do Termux chega em primeira voz textual ao chat.
KODUX: a síntese dos agentes é a entrada Z desta rodada.
INFODOSE: preservar a proveniência de cada pulso e devolver o checkpoint à próxima leitura.
'''
nomes = {'Atlas', 'Nova', 'Vitalis', 'Pulse', 'Artemis', 'Serena',
         'Kaos', 'Genus', 'Lumine', 'Solus', 'Rhea', 'Aion', 'Kodux'}
executados = set()

def rastrear(frame, evento, argumento):
    if evento == 'call' and frame.f_code.co_filename == str(arquivo):
        nome = frame.f_code.co_name.split('_', 1)[0]
        if nome in nomes:
            executados.add(nome)

motor = runpy.run_path(str(arquivo))
with TemporaryDirectory(dir=arquivo.parent, prefix='delta-fetch-') as pasta:
    memoria = Path(pasta, 'memoria.jsonl')
    sys.setprofile(rastrear)
    try:
        resultado = motor['ATIVAR_MALHA_VIVA'](comando, memoria_path=memoria, silent=True)
    finally:
        sys.setprofile(None)
    assert json.loads(memoria.read_text())['evento'] == 'PRESERVAR'
    assert executados == nomes, executados
    assert set(resultado) == {'kobllux', 'banking', 'estado'}
    assert resultado['kobllux']['seed'] == 9
    assert motor['KOB_CICLO'] == [3, 6, 9, 7]
    selo = motor['selar'](comando, artefato='DELTA_FETCH_CHAT', out_json=None, silent=True)
    assert resultado['kobllux']['z_hash'] == selo['sha256'][:16]
    assert selo['sha256'] == sha256(comando.encode()).hexdigest()
    print(json.dumps({'estado': 'ATIVO', 'funcoes_arquetipicas': sorted(executados),
                      'semente': resultado['kobllux']['seed'], 'ciclo': motor['KOB_CICLO'],
                      'z_hash': resultado['kobllux']['z_hash'], 'sha256_entrada': selo['sha256'],
                      'selagem': selo['opcode']}, ensure_ascii=False))
