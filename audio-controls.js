(() => {
  const player = document.getElementById('recordedPlayer');
  const choice = document.getElementById('recordedChoice');
  const status = document.getElementById('audioState');
  const introButton = document.getElementById('introAudio');
  const readButton = document.getElementById('readAudio');
  const pauseButton = document.getElementById('pauseAudio');
  const stopButton = document.getElementById('stopAudio');

  if (!player || !choice || !status || !introButton || !readButton || !pauseButton || !stopButton) {
    console.error('Controles de narração gravada indisponíveis: elementos necessários não encontrados.');
    return;
  }

  const files = {
    apresentacao: 'apresentacao.mp3',
    inicio: 'inicio.mp3',
    exposicoes: 'exposicoes.mp3',
    programacao: 'programacao.mp3',
    espacos: 'espacos.mp3',
    avaliacao: 'avaliacao.mp3'
  };
  const labels = {
    apresentacao: 'Apresentação do site',
    inicio: 'Início',
    exposicoes: 'Exposições',
    programacao: 'Programação',
    espacos: 'Espaços',
    avaliacao: 'Avaliação'
  };

  function setStatus(message, playing = false) {
    status.textContent = message;
    pauseButton.disabled = !playing;
    stopButton.disabled = !playing;
    pauseButton.textContent = '⏸ Pausar';
  }

  function loadRecording(name) {
    const file = files[name];
    if (!file) {
      setStatus('Não há uma gravação associada a esta seção.');
      return false;
    }

    choice.value = name;
    const source = new URL(file, document.baseURI).href;
    if (player.src !== source) {
      player.pause();
      player.src = source;
      player.load();
    }
    return true;
  }

  async function playRecording(name) {
    if (!loadRecording(name)) return;
    setStatus(`Carregando áudio: ${labels[name]}...`);
    try {
      await player.play();
      setStatus(`Reproduzindo: ${labels[name]}.`, true);
    } catch (error) {
      setStatus('Não foi possível reproduzir o áudio. Tente novamente.');
      console.error('Falha ao reproduzir a gravação:', error);
    }
  }

  function activeSection() {
    const selected = document.querySelector('.nav button[aria-current="page"]')?.dataset.page;
    const route = new URL(location.href).searchParams.get('pagina');
    return files[selected] ? selected : (files[route] ? route : 'inicio');
  }

  document.addEventListener('click', event => {
    const button = event.target.closest('#introAudio, #readAudio, #pauseAudio, #stopAudio');
    if (!button) return;

    event.preventDefault();
    event.stopImmediatePropagation();

    if (button === introButton) {
      playRecording('apresentacao');
    } else if (button === readButton) {
      playRecording(activeSection());
    } else if (button === pauseButton) {
      if (player.paused) {
        player.play().then(() => setStatus('Leitura retomada.', true)).catch(error => {
          setStatus('Não foi possível retomar o áudio. Tente novamente.');
          console.error('Falha ao retomar a gravação:', error);
        });
      } else {
        player.pause();
        pauseButton.textContent = '▶ Continuar';
        status.textContent = 'Leitura pausada.';
      }
    } else {
      player.pause();
      player.currentTime = 0;
      setStatus('Leitura parada. Escolha um botão para ouvir.');
    }
  }, true);

  document.addEventListener('change', event => {
    if (event.target !== choice) return;
    event.stopImmediatePropagation();
    player.pause();
    if (loadRecording(choice.value)) {
      setStatus(`Áudio pronto: ${labels[choice.value]}. Toque em reproduzir.`);
    }
  }, true);

  player.addEventListener('playing', () => {
    const name = choice.value;
    setStatus(`Reproduzindo: ${labels[name] || 'gravação'}.`, true);
  });
  player.addEventListener('pause', () => {
    if (!player.ended && player.currentTime > 0) {
      pauseButton.disabled = false;
      stopButton.disabled = false;
      pauseButton.textContent = '▶ Continuar';
      status.textContent = 'Leitura pausada.';
    }
  });
  player.addEventListener('ended', () => setStatus('Leitura concluída.'));
  player.addEventListener('error', () => {
    setStatus('Não foi possível carregar este áudio. Verifique a conexão e tente novamente.');
    console.error('Falha ao carregar o arquivo de áudio:', player.currentSrc);
  });

  introButton.disabled = false;
  readButton.disabled = false;
  choice.value = 'apresentacao';
  setStatus('Escolha “Apresentar site” ou “Ler página” para ouvir a gravação.');
})();
