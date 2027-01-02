import{o as e,r as t}from"./index-BsPCGEsG.js";import{Wa as n,g as r,u as i}from"./App-CMFDcmbh.js";var a=e(),o={jogo:`ia-permitida`,roteiro:`ia-roteiro-permitida`,reserva:`ia-reserva-permitida`},s=`A ${n} usa inteligência artificial`,c=`Para preparar perguntas, livros, músicas e curiosidades, a ${n} usa o Claude, uma inteligência artificial da empresa Anthropic.

Enviamos só o nome da cidade e o foco que vocês escreverem. Não enviamos e-mail, nomes, progresso nem as perguntas da família.

Você pode desligar quando quiser, em Minha conta.`,l=`Para montar o roteiro, a ${n} usa o Claude, uma inteligência artificial da empresa Anthropic.\n\nEnviamos a cidade, o bairro, as datas, os compromissos, o estilo da viagem, os comentários das sugestões, o que vocês escreverem ao pedir uma mudança e, de cada pessoa, a faixa de idade e os horários de chegada e saída.

Os nomes de quem está no grupo ou na viagem viram “Adulto 1” e “Criança 1”. Não enviamos e-mail, progresso no jogo, o nome da viagem nem as observações dos compromissos.

Você pode desligar quando quiser, em Minha conta.`,u=`Para ler a reserva, a ${n} usa o Claude, uma inteligência artificial da empresa Anthropic.\n\nEnviamos só o texto que aparece nesta tela, do jeito que vocês deixarem. Os e-mails, telefones, documentos, códigos e nomes que reconhecemos saem antes. Confiram, porque algum pode passar.

Nem o texto nem a resposta ficam guardados no Faro de Viagem.

Você pode desligar quando quiser, em Minha conta.`,d={jogo:{title:s,text:c},roteiro:{title:s,text:l},reserva:{title:s,text:u}};async function f(e,t=`jogo`){try{let n=await e.getItem(o[t]);return!!n&&JSON.parse(n)?.v===1}catch{return!1}}var p=async e=>(await Promise.all(Object.keys(o).map(t=>f(e,t)))).some(Boolean);async function m(e,t=`jogo`,n=Date.now()){await e.setItem(o[t],JSON.stringify({v:1,at:n}))}async function h(e){await Promise.all(Object.values(o).map(t=>e.removeItem(t)))}var g=t(),_={getItem:async e=>{try{return window.localStorage.getItem(e)}catch{return null}},setItem:async(e,t)=>{try{window.localStorage.setItem(e,t)}catch{}},removeItem:async e=>{try{window.localStorage.removeItem(e)}catch{}}};function v(e=`jogo`){let[t,n]=(0,a.useState)(!1),o=(0,a.useRef)(null),s=t=>{t&&m(_,e).catch(()=>{}),n(!1),o.current?.(t),o.current=null};return{pedir:async()=>await f(_,e)?!0:new Promise(e=>{o.current=e,n(!0)}),dialogo:(0,g.jsxs)(r,{aberto:t,titulo:d[e].title,onFechar:()=>s(!1),children:[d[e].text.split(`

`).map((e,t)=>(0,g.jsx)(`p`,{children:e},t)),(0,g.jsxs)(`div`,{className:`dialogo-botoes`,children:[(0,g.jsx)(i,{tipo:`secundario`,onClick:()=>s(!1),autoFocus:!0,children:`Agora não`}),(0,g.jsx)(i,{onClick:()=>s(!0),children:`Concordo`})]})]})}}export{h as i,v as n,p as r,_ as t};