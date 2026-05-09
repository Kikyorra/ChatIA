let input = document.getElementById('inputMensagem');
let botao = document.getElementById('enviar');
let mensagens = document.getElementById('mensagens');
let apagar = document.getElementById('apagar');
let tema = document.getElementById('tema');

let listaMensagens = [];



function criarMensagem(texto, tipo, hora) {

    let novaMensagem = document.createElement('div');

    novaMensagem.classList.add('mensagem');

    novaMensagem.classList.add(tipo);

    novaMensagem.innerHTML = `
        <strong>${tipo === 'usuario' ? 'Você' : 'IA'}</strong>
        <p>${texto}</p>
        <span>${hora}</span>
    `;

    mensagens.appendChild(novaMensagem);

    mensagens.scrollTop = mensagens.scrollHeight;

}



function salvarMensagens() {

    localStorage.setItem(
        'mensagens',
        JSON.stringify(listaMensagens)
    );

}



let mensagensSalvas = localStorage.getItem('mensagens');

if(mensagensSalvas) {

    listaMensagens = JSON.parse(mensagensSalvas);

    listaMensagens.forEach(function(mensagem) {

        criarMensagem(
            mensagem.texto,
            mensagem.tipo,
            mensagem.hora
        );

    });

}



botao.addEventListener('click', async function(){

    let texto = input.value.trim();

    if(texto === '') {
        return;
    }

    let hora = new Date().toLocaleTimeString();

    criarMensagem(texto, 'usuario', hora);

    let novaMensagem = {

        texto: texto,

        tipo: 'usuario',

        hora: hora

    };

    listaMensagens.push(novaMensagem);

    salvarMensagens();

    input.value = '';



    let digitando = document.createElement('div');

    digitando.classList.add('mensagem');

    digitando.classList.add('bot');

    digitando.id = 'digitando';

    digitando.innerHTML = `
        <strong>IA</strong>
        <p>Digitando...</p>
    `;

    mensagens.appendChild(digitando);

    mensagens.scrollTop = mensagens.scrollHeight;



    setTimeout(async function(){

        let respostaIA = await conversarComIA(texto);

        document.getElementById('digitando').remove();



        let resposta = {

            texto: respostaIA,

            tipo: 'bot',

            hora: new Date().toLocaleTimeString()

        };



        criarMensagemComEfeito(
            resposta.texto,
            resposta.tipo,
            resposta.hora
        );



        listaMensagens.push(resposta);

        salvarMensagens();

    }, 1000);

});



function criarMensagemComEfeito(texto, tipo, hora) {

    let novaMensagem = document.createElement('div');

    novaMensagem.classList.add('mensagem');

    novaMensagem.classList.add(tipo);

    novaMensagem.innerHTML = `
        <strong>IA</strong>
        <p></p>
        <span>${hora}</span>
    `;

    mensagens.appendChild(novaMensagem);

    let paragrafo = novaMensagem.querySelector('p');

    let i = 0;

    let intervalo = setInterval(function(){

        paragrafo.textContent += texto[i];

        i++;

        mensagens.scrollTop = mensagens.scrollHeight;

        if(i >= texto.length) {

            clearInterval(intervalo);

        }

    }, 20);

}



input.addEventListener('keydown', function(event) {

    if(event.key === 'Enter' && !event.shiftKey) {

        event.preventDefault();

        botao.click();

    }

});



apagar.addEventListener('click', function() {

    mensagens.innerHTML = '';

    listaMensagens = [];

    localStorage.removeItem('mensagens');

});



tema.addEventListener('click', function(){

    document.body.classList.toggle('dark');

});



async function conversarComIA(mensagem) {

    try {

        let historico = listaMensagens.map(function(msg){

            return {

                role: msg.tipo === 'usuario' ? 'user' : 'assistant',

                content: msg.texto

            };

        });



        historico.push({

            role: 'user',

            content: mensagem

        });



        let resposta = await fetch('https://openrouter.ai/api/v1/chat/completions', {

            method: 'POST',

            headers: {

                'Content-Type': 'application/json',

                'Authorization': 'Bearer process.env.API_KEY'
            },

            body: JSON.stringify({

                model: 'openrouter/free',

                messages: historico

            })

        });



        let dados = await resposta.json();

        console.log(dados);



        if(dados.error) {

            return dados.error.message;

        }



        return dados.choices[0].message.content;

    } catch(erro) {

        console.error(erro);

        return 'Erro ao conversar com a IA 😢';

    }

}



function falarTexto(texto) {

    let fala = new SpeechSynthesisUtterance(texto);

    speechSynthesis.speak(fala);

}



let reconhecimento = new webkitSpeechRecognition();

reconhecimento.lang = 'pt-BR';



let microfone = document.getElementById('microfone');



microfone.addEventListener('click', function(){

    reconhecimento.start();

});



reconhecimento.onresult = function(event){

    let textoFalado = event.results[0][0].transcript;

    input.value = textoFalado;

};



function exportarChat() {

    let dados = JSON.stringify(listaMensagens, null, 2);

    let blob = new Blob([dados], {

        type: 'application/json'

    });

    let link = document.createElement('a');

    link.href = URL.createObjectURL(blob);

    link.download = 'chat.json';

    link.click();

}



let exportar = document.getElementById('exportar');



exportar.addEventListener('click', exportarChat);