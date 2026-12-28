/* RM-IA · quiz Reprogr(AME-SE)
   As respostas ficam no navegador da aluna. Só nome, WhatsApp, e-mail e país
   (e a aplicação para consultoria ou mentoria) vão para a planilha da Amanda. */

const SCRIPT_URL = ""; // colar aqui a URL do Apps Script publicado
const LINK_AUDIO = "https://queridagratidao.github.io/reprograme-se/audio/";
const LINK_APLICAR = "https://queridagratidao.github.io/reprograme-se/aplicar/";
const CHAVE = "rmia_respostas_v1";
/* Botões da página final do PDF. Link vazio = o botão não aparece. */
const LINKS_FINAIS = [
  ["Acessível Yoga: aulas gravadas", "https://queridagratidao.github.io/acessivel-yoga/"],
  ["Yogaflix: aulas ao vivo", "https://queridagratidao.github.io/yogaflix/"],
  ["Instagram @queridagratidaoyoga", "https://www.instagram.com/queridagratidaoyoga/"],
  ["YouTube: meditação toda semana", "https://www.youtube.com/@amandamoraes-j1j"],
  ["Canal VIP no Instagram", "https://ig.me/j/AbbqDAQuo0AJgEmI/"],
  ["Grupo no Telegram", "https://t.me/+dKvCmNxFBRzjNWWl"]
];

let A = {};      // respostas
let tela = 0;

/* ---------- utilidades ---------- */
const $ = s => document.querySelector(s);
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
function salvar() { try { localStorage.setItem(CHAVE, JSON.stringify({ A, tela })); } catch (e) {} }
function carregar() { try { const d = JSON.parse(localStorage.getItem(CHAVE) || "null"); if (d && d.A) return d; } catch (e) {} return null; }
function apagar() { try { localStorage.removeItem(CHAVE); } catch (e) {} }
function enviar(dados) {
  if (!SCRIPT_URL) return Promise.resolve();
  return fetch(SCRIPT_URL, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(dados) }).catch(() => {});
}
const marcados = () => new Set(Object.keys(A).filter(k => k.startsWith("pd_") && A[k]).map(k => k.slice(3)));
function opcoesArea(area) { return PADROES.filter(p => p.a === area); }

/* ---------- telas ---------- */
const TEMPO = [
  { v: "t1", t: "Até 10 minutos" }, { v: "t2", t: "De 10 a 20 minutos" }, { v: "t3", t: "De 20 a 30 minutos" },
  { v: "t4", t: "De 30 minutos a 1 hora" }, { v: "t5", t: "Mais de 1 hora" }
];

function telaArea(area, idx) {
  const campos = [];
  if (area.id === "espiritual") {
    campos.push({ id: "esp_rel", tipo: "radio", label: "Como é a sua relação com a espiritualidade hoje?", req: true, opcoes: [
      { v: "ateia", t: "Sou ateia ou ateu" }, { v: "agnostica", t: "Não tenho religião, mas acredito em alguma coisa" },
      { v: "religiao", t: "Tenho uma religião (não precisa dizer qual)" }, { v: "naoresp", t: "Prefiro não responder" }] });
    campos.push({ id: "pds", tipo: "padroes", area: area.id, label: "Marque o que parece com você hoje:",
      cond: () => A.esp_rel && A.esp_rel !== "ateia",
      filtro: p => p.id !== "religiao_distante" || A.esp_rel === "religiao" });
    campos.push({ id: "mapa_" + area.id, tipo: "textarea", label: "Do seu mapa da Aula 2: como está o seu lado espiritual hoje? (opcional)",
      cond: () => A.esp_rel && A.esp_rel !== "ateia", ph: "Cole aqui o que anotou, ou escreva com as suas palavras." });
  } else {
    campos.push({ id: "pds", tipo: "padroes", area: area.id, label: "Marque tudo o que parece com você hoje:" });
    campos.push({ id: "mapa_" + area.id, tipo: "textarea", label: "Do seu mapa da Aula 2: como essa área está hoje na sua vida? (opcional)",
      ajuda: "Como está, o que você pensa sobre você, os hábitos que repete, o que evita, como se sente e o que já funciona.",
      ph: "Cole aqui o que anotou, ou escreva com as suas palavras." });
  }
  return { etapa: "Parte 1 · Onde você está hoje", titulo: area.nome, texto: area.desc + " Não existe resposta certa: marque com verdade e sem julgamento.", campos };
}

const TELAS = [
  { tipo: "inicio" },
  { etapa: "Antes de começar", titulo: "Quem é você?", texto: "O seu nome aparece no seu Mapa. Os seus contatos vão só para a Amanda, para ela saber quem fez o quiz.",
    campos: [
      { id: "nome", tipo: "text", label: "Seu nome", req: true, ph: "Como você quer ser chamada ou chamado" },
      { id: "whatsapp", tipo: "tel", label: "WhatsApp com DDD", req: true, ph: "(51) 99999-9999" },
      { id: "email", tipo: "email", label: "E-mail (o mesmo da compra na Hotmart)", req: true, ph: "voce@email.com" },
      { id: "pais", tipo: "radio", label: "Onde você mora?", req: true, opcoes: [{ v: "brasil", t: "Brasil" }, { v: "portugal", t: "Portugal" }, { v: "outro", t: "Outro país" }] },
      { id: "consent", tipo: "consent", req: true, label: "Autorizo o envio do meu nome, WhatsApp, e-mail e país para a Amanda Moraes, para contato sobre o curso. Entendo que as minhas respostas pessoais deste quiz ficam só no meu navegador e no meu PDF." }
    ], aoAvancar: () => enviar({ tipo: "lead", nome: A.nome, whatsapp: A.whatsapp, email: A.email, pais: A.pais, origem: "quiz-reprograme-se" }) },
  { etapa: "Antes de começar", titulo: "A sua estrutura de hoje", texto: "Isso ajuda o seu Mapa a sugerir passos que cabem na sua vida real.",
    campos: [
      { id: "tempo", tipo: "radio", label: "Quanto tempo livre real você tem por dia para você?", req: true, opcoes: TEMPO },
      { id: "horario", tipo: "check", label: "Em que momento do dia você costuma ter um tempo vago?", opcoes: [
        { v: "Manhã cedo", t: "Manhã cedo" }, { v: "Hora do almoço", t: "Hora do almoço" }, { v: "Tarde", t: "Tarde" }, { v: "Noite", t: "Noite" }, { v: "Fim de semana", t: "Só no fim de semana" }] },
      { id: "relacao", tipo: "radio", label: "Hoje você está:", opcoes: [
        { v: "Sem relacionamento", t: "Sem relacionamento" }, { v: "Namorando", t: "Namorando" }, { v: "Casada ou casado, ou em união", t: "Casada ou casado, ou em união" }, { v: "Separada, separado ou viúva, viúvo", t: "Separada ou separado, viúva ou viúvo" }] },
      { id: "mora", tipo: "check", label: "Com quem você mora?", opcoes: [
        { v: "Só", t: "Moro só" }, { v: "Cônjuge", t: "Com cônjuge ou parceria" }, { v: "Filhos", t: "Com filhos" }, { v: "Pais", t: "Com pais" }, { v: "Outras pessoas", t: "Com outras pessoas" }] },
      { id: "casa", tipo: "radio", label: "As responsabilidades da casa:", opcoes: [
        { v: "comigo", t: "Ficam quase todas comigo" }, { v: "divididas", t: "São divididas com quem mora comigo" }, { v: "outros", t: "Ficam mais com outra pessoa" }] },
      { id: "trabalho_tipo", tipo: "radio", label: "Como você trabalha hoje?", req: true, opcoes: [
        { v: "clt", t: "CLT, com horário comercial" }, { v: "pj", t: "PJ ou empreendendo" }, { v: "autonomo", t: "Autônoma ou autônomo" }, { v: "publico", t: "Serviço público" },
        { v: "estudante", t: "Estudando" }, { v: "sem", t: "Sem trabalho no momento" }, { v: "aposentado", t: "Aposentada ou aposentado" }] },
      { id: "renda", tipo: "radio", label: "Quanto você ganha por mês hoje, mais ou menos?", ajuda: "Usamos só para pensar nos degraus. Fica no seu navegador.", opcoes: RENDA.slice(0, 6).map(r => ({ v: r.id, t: r.t })).concat([{ v: "nr", t: "Prefiro não responder" }]) }
    ] },
  ...AREAS.map(telaArea),
  { etapa: "Parte 1 · Suas anotações", titulo: "O que você anotou nas aulas", texto: "Cole aqui as respostas que você guardou. Tudo é opcional: preencha o que tiver.",
    campos: [
      { id: "aula1", tipo: "textarea", label: "Os programas que rodam em você", ajuda: "Os 5 programas do dia: o que aconteceu, o que pensou ou sentiu, o que fez e o resultado de sempre." },
      { id: "aula3", tipo: "textarea", label: "Seu cérebro procura provas", ajuda: "A crença, as 3 provas que confirmam, as 3 provas que ampliam a visão e a prova pequena de hoje." },
      { id: "aula4", tipo: "textarea", label: "Por que você continua no mesmo lugar?", ajuda: "O padrão, o que você ganha mantendo ele, do que ele te protege e o jeito novo de atender essa necessidade." },
      { id: "aula5", tipo: "textarea", label: "Seu teto não é o tamanho do seu sonho", ajuda: "O sonho, o ponto atual, a frase do teto, o próximo degrau e a ação de 24 horas." },
      { id: "aula6", tipo: "textarea", label: "Jogador ou personagem?", ajuda: "A situação, o que o personagem concluiu, o que o jogador enxerga e a resposta nova." },
      { id: "aula9", tipo: "textarea", label: "Quebrando o programa antigo", ajuda: "O gatilho, a resposta antiga e o plano 'se acontecer isso, então eu faço aquilo'." }
    ] },
  { etapa: "Parte 2 · Quem você quer ser", titulo: "A sua vida ideal (1 de 2)", texto: "Do seu mapa da Aula 10. Como você quer que cada área esteja? Descreva a cena concreta, o que você pensa sobre você e os hábitos da sua nova identidade.",
    campos: ["corpo", "mente", "emocional", "espiritual", "amor"].map(a => ({ id: "ideal_" + a, tipo: "textarea", label: AREAS.find(x => x.id === a).nome,
      cond: a === "espiritual" ? () => A.esp_rel !== "ateia" : null, ph: "Como seria perfeito para você?" })) },
  { etapa: "Parte 2 · Quem você quer ser", titulo: "A sua vida ideal (2 de 2)", texto: "Continue descrevendo, do jeito que faz sentido para você, e não do jeito que os outros esperam.",
    campos: ["familia", "amizades", "trabalho", "dinheiro"].map(a => ({ id: "ideal_" + a, tipo: "textarea", label: AREAS.find(x => x.id === a).nome, ph: "O que teria que ter? Como teria que ser?" }))
      .concat([{ id: "frase_identidade", tipo: "text", label: "Se você pudesse resumir a sua nova identidade em uma frase, qual seria?", ph: "Eu sou uma pessoa que..." }]) },
  { etapa: "Parte 2 · Quem você quer ser", titulo: "Liberdade, propósito e dinheiro", texto: "Aqui aparecem pistas do seu propósito e dos caminhos possíveis.",
    campos: [
      { id: "liberdade", tipo: "check", label: "O que seria liberdade para você hoje?", opcoes: [
        { v: "Trabalhar de qualquer lugar", t: "Trabalhar de qualquer lugar" }, { v: "Ter tempo para a família", t: "Ter tempo para a família" }, { v: "Viajar mais", t: "Viajar mais" },
        { v: "Não depender de chefe", t: "Não depender de chefe" }, { v: "Ter dinheiro guardado", t: "Ter dinheiro guardado" }, { v: "Ter saúde para fazer o que quiser", t: "Ter saúde para fazer o que quiser" }, { v: "Ter paz por dentro", t: "Ter paz por dentro" }] },
      { id: "liberdade_txt", tipo: "text", label: "Quer completar com as suas palavras?" },
      { id: "proposito", tipo: "textarea", label: "Se você já fosse milionária ou milionário, o que faria e ensinaria até de graça, só por amor?", ajuda: "A resposta pode mostrar o seu propósito e também um caminho de renda extra ou de negócio." },
      { id: "proposito_temas", tipo: "check", label: "Isso tem a ver com:", opcoes: [
        { v: "Ensinar", t: "Ensinar" }, { v: "Cuidar de pessoas", t: "Cuidar de pessoas" }, { v: "Criar e fazer arte", t: "Criar e fazer arte" }, { v: "Natureza e animais", t: "Natureza e animais" },
        { v: "Saúde e movimento", t: "Saúde e movimento" }, { v: "Negócios e organização", t: "Negócios e organização" }, { v: "Espiritualidade", t: "Espiritualidade" }] },
      { id: "meta", tipo: "radio", label: "Quanto você gostaria de ganhar por mês?", opcoes: RENDA.map(r => ({ v: r.id, t: r.t })).concat([{ v: "nr", t: "Prefiro não responder" }]) },
      { id: "caminhos", tipo: "check", label: "Quais caminhos fazem sentido para você hoje?", opcoes: [
        { v: "Crescer onde estou", t: "Crescer onde estou (promoção, novas funções)" }, { v: "Trocar de empresa", t: "Trocar de empresa" }, { v: "Renda extra", t: "Renda extra nas horas vagas" },
        { v: "Empreender", t: "Empreender" }, { v: "Mudar de área", t: "Mudar de área" }, { v: "Reposicionar meu negócio", t: "Reposicionar o meu negócio" }] }
    ] },
  { etapa: "Parte 2 · Seu alter ego", titulo: "Quem já vive a vida que você quer?", texto: "Pense numa pessoa real, imaginada, ou numa mistura de várias referências, como um mapa. Responda como ela vive.",
    campos: [
      { id: "ae_quem", tipo: "text", label: "Quem é essa pessoa? (pode ser uma mistura)" },
      { id: "ae_acorda", tipo: "text", label: "O que ela faz quando acorda?" },
      { id: "ae_veste", tipo: "text", label: "Como ela se veste?" },
      { id: "ae_come", tipo: "text", label: "O que ela come e como cuida do corpo?" },
      { id: "ae_esporte", tipo: "text", label: "Que esportes ou práticas ela faz?" },
      { id: "ae_decisoes", tipo: "text", label: "Que tipo de decisões ela toma?" },
      { id: "ae_agenda", tipo: "text", label: "Como ela organiza a agenda?" }
    ] },
  { etapa: "Parte 2 · Seu alter ego", titulo: "O mundo do seu alter ego", texto: "Continue: quanto mais concreto, mais fácil fica imitar com as condições de hoje.",
    campos: [
      { id: "ae_lugares", tipo: "text", label: "Que lugares ela frequenta?" },
      { id: "ae_pessoas", tipo: "text", label: "Que tipo de pessoas estão na vida dela?" },
      { id: "ae_consome", tipo: "text", label: "O que ela lê, assiste e escuta?" },
      { id: "ae_naoabre", tipo: "text", label: "Do que ela não abre mão?" },
      { id: "ae_abre", tipo: "text", label: "Do que ela abre mão?" },
      { id: "ae_faltar", tipo: "text", label: "O que não pode faltar na vida dela?" },
      { id: "ae_naoentra", tipo: "text", label: "O que não faz sentido para ela e não entra na vida dela?" }
    ] },
  { etapa: "Parte 2 · Seu alter ego", titulo: "O que você já pode imitar", texto: "Com as condições de hoje, nem que seja uma vez por semana ou por mês. Sem dívida e sem comprometer as contas.",
    campos: [
      { id: "ae_ideias", tipo: "check", label: "O que você consegue começar já?", opcoes: [
        { v: "Frequentar um lugar que ela frequenta", t: "Frequentar um lugar que ela frequenta (mesmo que só para pedir uma água)" },
        { v: "Me vestir como ela se vestiria", t: "Me vestir como ela se vestiria, com o que eu já tenho ou posso" },
        { v: "Falar comigo como ela fala", t: "Falar comigo como ela fala consigo" },
        { v: "Cuidar do corpo como ela cuida", t: "Cuidar do corpo como ela cuida, um passo de cada vez" },
        { v: "Organizar a agenda como ela organiza", t: "Organizar a agenda como ela organiza" },
        { v: "Ler, ouvir ou assistir o que ela consome", t: "Ler, ouvir ou assistir o que ela consome" },
        { v: "Estar perto de pessoas como as que ela tem por perto", t: "Estar perto de pessoas como as que ela tem por perto" }] },
      { id: "ae_comeca", tipo: "textarea", label: "Descreva 3 pedaços dessa vida que você vai viver nesta semana:" },
      { id: "ae_pedestal", tipo: "text", label: "O que do mundo dela hoje parece 'de outro mundo' para você? Isso é o que vamos tirar do pedestal." }
    ] },
  { etapa: "Parte 2 · Seus horizontes", titulo: "Aonde você quer chegar", texto: "Três meses é o primeiro passo: tempo para um hábito novo começar a ficar natural e você já sentir diferença.",
    campos: [
      { id: "h3", tipo: "textarea", label: "Daqui a 3 meses, o que você quer que já tenha mudado?" },
      { id: "h12", tipo: "textarea", label: "Daqui a 1 ano?" },
      { id: "h60", tipo: "textarea", label: "Daqui a 5 anos, como é a sua vida?" },
      { id: "muda", tipo: "textarea", label: "O que você mais quer que mude, mesmo sem saber ainda como?" }
    ] },
  { tipo: "fim" }
];

/* ---------- renderização ---------- */
function visivel(c) { return !c.cond || c.cond(); }

function renderCampo(c) {
  if (!visivel(c)) return "";
  const lab = c.label ? `<label class="rot">${esc(c.label)}${c.req ? "" : ""}</label>` : "";
  const aj = c.ajuda ? `<p class="ajuda">${esc(c.ajuda)}</p>` : "";
  let h = "";
  if (c.tipo === "text" || c.tipo === "email" || c.tipo === "tel") {
    h = `<input type="${c.tipo}" data-id="${c.id}" value="${esc(A[c.id] || "")}" placeholder="${esc(c.ph || "")}">`;
  } else if (c.tipo === "textarea") {
    h = `<textarea data-id="${c.id}" placeholder="${esc(c.ph || "")}">${esc(A[c.id] || "")}</textarea>`;
  } else if (c.tipo === "radio") {
    h = `<div class="opcoes">` + c.opcoes.map(o => `<label class="op ${A[c.id] === o.v ? "marcada" : ""}"><input type="radio" name="${c.id}" data-id="${c.id}" value="${esc(o.v)}" ${A[c.id] === o.v ? "checked" : ""}><span>${esc(o.t)}</span></label>`).join("") + `</div>`;
  } else if (c.tipo === "check") {
    const arr = A[c.id] || [];
    h = `<div class="opcoes">` + c.opcoes.map(o => `<label class="op ${arr.includes(o.v) ? "marcada" : ""}"><input type="checkbox" data-grupo="${c.id}" value="${esc(o.v)}" ${arr.includes(o.v) ? "checked" : ""}><span>${esc(o.t)}</span></label>`).join("") + `</div>`;
  } else if (c.tipo === "padroes") {
    const lista = opcoesArea(c.area).filter(c.filtro || (() => true));
    h = `<div class="opcoes">` + lista.map(p => `<label class="op ${A["pd_" + p.id] ? "marcada" : ""}"><input type="checkbox" data-pd="${p.id}" ${A["pd_" + p.id] ? "checked" : ""}><span>${esc(p.t)}</span></label>`).join("") + `</div><div id="alerta-risco"></div>`;
  } else if (c.tipo === "consent") {
    return `<div class="campo"><label class="op ${A[c.id] ? "marcada" : ""}"><input type="checkbox" data-id="${c.id}" ${A[c.id] ? "checked" : ""}><span>${esc(c.label)}</span></label></div>`;
  }
  return `<div class="campo">${lab}${aj}${h}</div>`;
}

function alertaRisco() {
  const div = document.getElementById("alerta-risco");
  if (!div) return;
  if (A.pd_risco) {
    const lista = CONTATOS[A.pais || "outro"].map(x => `<li>${esc(x)}</li>`).join("");
    div.innerHTML = `<div class="alerta"><strong>Obrigada por compartilhar isso.</strong> O que você sente importa, e você não precisa passar por isso sozinha ou sozinho. Por favor, converse agora com alguém que pode te ouvir:<ul>${lista}</ul><p style="margin-top:8px">Você pode continuar o quiz depois, com calma. O seu Mapa também vai trazer esses contatos.</p></div>`;
  } else div.innerHTML = "";
}

function render() {
  const t = TELAS[tela];
  $("#progresso").style.width = Math.round(tela / (TELAS.length - 1) * 100) + "%";
  window.scrollTo(0, 0);
  if (t.tipo === "inicio") return renderInicio();
  if (t.tipo === "fim") return renderFim();
  $("#app").innerHTML = `
    <p class="etapa">${esc(t.etapa)}</p>
    <h1>${esc(t.titulo)}</h1>
    <div class="intro"><p>${esc(t.texto)}</p></div>
    <div class="cartao">${t.campos.map(renderCampo).join("")}</div>
    <p class="erro" id="erro"></p>
    <div class="botoes">
      <button class="btn sec" id="voltar">Voltar</button>
      <span class="salvo">Etapa ${tela} de ${TELAS.length - 2}</span>
      <button class="btn" id="avancar">${tela === TELAS.length - 2 ? "Gerar o meu Mapa" : "Continuar"}</button>
    </div>`;
  ligar();
  alertaRisco();
}

function ligar() {
  document.querySelectorAll("[data-id]").forEach(el => {
    const ev = (el.type === "radio" || el.type === "checkbox") ? "change" : "input";
    el.addEventListener(ev, () => {
      if (el.type === "radio") { A[el.dataset.id] = el.value; salvar(); render(); return; }
      if (el.type === "checkbox") { A[el.dataset.id] = el.checked; el.closest(".op").classList.toggle("marcada", el.checked); salvar(); return; }
      A[el.dataset.id] = el.value; salvar();
    });
  });
  document.querySelectorAll("[data-grupo]").forEach(el => el.addEventListener("change", () => {
    const g = el.dataset.grupo; const arr = new Set(A[g] || []);
    el.checked ? arr.add(el.value) : arr.delete(el.value);
    A[g] = [...arr]; el.closest(".op").classList.toggle("marcada", el.checked); salvar();
  }));
  document.querySelectorAll("[data-pd]").forEach(el => el.addEventListener("change", () => {
    A["pd_" + el.dataset.pd] = el.checked; el.closest(".op").classList.toggle("marcada", el.checked); salvar();
    if (el.dataset.pd === "risco") alertaRisco();
  }));
  const v = $("#voltar"); if (v) v.onclick = () => { tela = Math.max(0, tela - 1); salvar(); render(); };
  const a = $("#avancar"); if (a) a.onclick = avancar;
}

function avancar() {
  const t = TELAS[tela];
  const falta = (t.campos || []).filter(c => c.req && visivel(c) && !(c.tipo === "check" ? (A[c.id] || []).length : A[c.id]));
  if (falta.length) { $("#erro").textContent = "Falta responder: " + falta.map(c => c.label.split(".")[0]).join("; ") + "."; return; }
  if (t.campos && t.campos.some(c => c.id === "email") && !/^\S+@\S+\.\S+$/.test(A.email || "")) { $("#erro").textContent = "Confira o seu e-mail."; return; }
  if (t.aoAvancar) t.aoAvancar();
  tela++; salvar(); render();
}

function renderInicio() {
  const salvo = carregar();
  $("#app").innerHTML = `
    <p class="etapa">RM-IA · Aula 12 · Seu plano de identidade</p>
    <h1>Mapa de Reprogramação para <em>Acessar a Nova Realidade</em></h1>
    <div class="intro">
      <p>Aqui você passa as respostas que guardou durante as aulas. A RM-IA cruza tudo e monta o seu Mapa em PDF: onde você está hoje, os padrões que se repetem, o que talvez te mantenha neles, quem você quer ser e os hábitos para acessar a sua nova identidade.</p>
      <p><strong>Antes de começar, tenha em mãos:</strong></p>
      <ul class="lista-check">
        <li>os mapas das Aulas 2 e 10;</li>
        <li>as anotações das outras aulas (comentários ou bloco de notas);</li>
        <li>uns 30 minutos com calma.</li>
      </ul>
    </div>
    <div class="frase">Plano bom não cobra perfeição. Plano bom mostra o próximo passo possível.</div>
    <div class="cartao nota">
      <p><strong>Sobre as suas respostas:</strong> elas ficam só no seu navegador e no seu PDF. Só o seu nome, WhatsApp, e-mail e país vão para a Amanda. Se você fechar a página, pode continuar de onde parou neste mesmo aparelho.</p>
      <p style="margin-top:8px"><strong>Importante:</strong> o Mapa traz sugestões para você refletir. Não é diagnóstico e não substitui acompanhamento psicológico, médico ou de outro profissional.</p>
    </div>
    <div class="botoes">
      ${salvo && salvo.tela > 1 ? `<button class="btn sec" id="recomecar">Começar do zero</button><button class="btn" id="continuar">Continuar de onde parei</button>` : `<span></span><button class="btn" id="comecar">Começar</button>`}
    </div>`;
  const c = $("#comecar"); if (c) c.onclick = () => { tela = 1; salvar(); render(); };
  const ct = $("#continuar"); if (ct) ct.onclick = () => { A = salvo.A; tela = salvo.tela; render(); };
  const r = $("#recomecar"); if (r) r.onclick = () => { apagar(); A = {}; tela = 1; render(); };
}

function renderFim() {
  $("#progresso").style.width = "100%";
  const nome = (A.nome || "").split(" ")[0];
  $("#app").innerHTML = `
    <div class="resultado">
      <p class="etapa">Pronto</p>
      <h1>${esc(nome)}, o seu Mapa está pronto.</h1>
      <div class="intro"><p>Baixe o PDF e leia com calma. Depois, escolha um foco para os próximos 7 dias e comece pelo passo pequeno de hoje.</p></div>
      ${A.pd_risco ? `<div class="alerta" style="margin-bottom:18px"><strong>Antes de tudo:</strong> você contou que tem tido pensamentos difíceis. Por favor, fale hoje com alguém que pode te ouvir.<ul>${CONTATOS[A.pais || "outro"].map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>` : ""}
      <div class="cartao" style="text-align:center">
        <button class="btn ouro" id="baixar">Baixar o meu Mapa em PDF</button>
        <p class="nota" style="margin-top:10px">Se não baixar, verifique se o navegador bloqueou o download.</p>
      </div>

      <div class="cartao">
        <h2>Suas afirmações viram um áudio</h2>
        <p>No seu Mapa tem uma lista de afirmações. Grave um áudio com a sua voz lendo essas frases e escute todos os dias, antes de dormir. A aula do módulo O Criador ensina como fazer.</p>
        <p style="margin-top:10px">Prefere receber pronto, com filtros e música de fundo? <a href="${LINK_AUDIO}" style="color:var(--ouro-esc);font-weight:700">Peça a sua reprogramação mental personalizada</a> (opcional, pago à parte).</p>
      </div>

      <div class="cartao" id="aplicar">
        <img src="../marca-consultoria/simbolo.png" alt="" style="width:64px;display:block;margin:0 auto 12px">
        <h2>Quer um direcional mais aprofundado?</h2>
        <p>O RM-IA foi alimentado com os conhecimentos da Amanda e entrega um direcional para você refletir e começar. Se você quiser que a Amanda olhe o seu caso pessoalmente, aplique para a consultoria ou a mentoria. É uma aplicação prévia: ela entra em contato para uma conversa 1 a 1 e, depois disso, envia o link de pagamento.</p>
        <ul class="lista-check">
          <li><strong>Consultoria:</strong> sessões pontuais ou em pacote. Em média R$ 197 por sessão à vista, ou em até 12 vezes (com acréscimo da Hotmart), com condição especial a partir de 5 sessões.</li>
          <li><strong>Mentoria:</strong> acompanhamento de 6 meses a 1 ano, com um encontro por mês. R$ 5.000 à vista, ou em até 12 vezes (com acréscimo da Hotmart).</li>
        </ul>
        <div id="formAplicar" style="margin-top:16px">
          <div class="campo"><label class="rot">Nome</label><input type="text" id="ap_nome" value="${esc(A.nome || "")}"></div>
          <div class="campo"><label class="rot">WhatsApp com DDD</label><input type="tel" id="ap_whats" value="${esc(A.whatsapp || "")}"></div>
          <div class="campo"><label class="rot">E-mail</label><input type="email" id="ap_email" value="${esc(A.email || "")}"></div>
          <div class="campo"><label class="rot">De onde você veio?</label><select id="ap_origem">
            <option>Curso Reprogr(AME-SE)</option><option>Indicação</option><option>Instagram</option><option>Google</option><option>Anúncio</option><option>Outro</option></select></div>
          <div class="campo"><label class="rot">O que você procura?</label><select id="ap_tipo">
            <option>Consultoria</option><option>Mentoria</option><option>Ainda não sei, quero um direcionamento</option></select></div>
          <div class="campo"><label class="rot">Conte brevemente por que você quer esse acompanhamento</label><textarea id="ap_msg" placeholder="Uma mudança de vida, no seu negócio ou em outro ponto."></textarea></div>
          <button class="btn" id="btnAplicar">Enviar a minha aplicação</button>
          <p class="erro" id="erroAp"></p>
        </div>
        <div class="ok" id="okAplicar">Aplicação enviada. A Amanda vai entrar em contato com você pelo WhatsApp ou e-mail.</div>
      </div>

      <div class="cartao nota">
        <p>Quer apagar as suas respostas deste aparelho? Baixe o PDF antes, porque depois não dá para recuperar.</p>
        <div class="botoes" style="margin-top:12px"><button class="btn sec" id="voltarFim">Revisar respostas</button><button class="btn sec" id="apagar">Apagar as minhas respostas</button></div>
      </div>
    </div>`;
  $("#baixar").onclick = gerarPDF;
  $("#voltarFim").onclick = () => { tela = TELAS.length - 2; render(); };
  $("#apagar").onclick = () => { if (confirmarApagar()) { apagar(); A = {}; tela = 0; render(); } };
  $("#btnAplicar").onclick = () => {
    const d = { tipo: "aplicacao", nome: $("#ap_nome").value.trim(), whatsapp: $("#ap_whats").value.trim(), email: $("#ap_email").value.trim(),
      origem: $("#ap_origem").value, interesse: $("#ap_tipo").value, mensagem: $("#ap_msg").value.trim() };
    if (!d.nome || !d.whatsapp || !/^\S+@\S+\.\S+$/.test(d.email)) { $("#erroAp").textContent = "Preencha nome, WhatsApp e um e-mail válido."; return; }
    $("#btnAplicar").disabled = true;
    enviar(d).then(() => { $("#formAplicar").style.display = "none"; $("#okAplicar").style.display = "block"; });
  };
}

function confirmarApagar() {
  const b = $("#apagar");
  if (b.dataset.conf) return true;
  b.dataset.conf = "1"; b.textContent = "Clique de novo para confirmar"; return false;
}

/* ---------- análise ---------- */
function analisar() {
  const M = marcados();
  M.delete("risco");
  const porArea = {};
  AREAS.forEach(a => { porArea[a.id] = PADROES.filter(p => p.a === a.id && M.has(p.id)); });
  if (A.esp_rel === "ateia") porArea.espiritual = [];
  const ranking = AREAS.map(a => ({ a, n: porArea[a.id].length })).filter(x => x.n > 0).sort((x, y) => y.n - x.n);
  const top3 = ranking.slice(0, 3).map(x => x.a);
  const curto = ["t1", "t2"].includes(A.tempo);
  return { M, porArea, ranking, top3, curto };
}

function tem(M, ...ids) { return ids.some(i => M.has(i)); }

function cruzamentos(R) {
  const M = R.M, out = [];
  const nomeArea = id => AREAS.find(a => a.id === id).nome;
  // 1. Identidade atual x desejada
  if (R.ranking.length) {
    const areas = R.ranking.slice(0, 3).map(x => x.a.nome.toLowerCase()).join(", ");
    out.push(["Quem você está sendo x quem você quer ser",
      `Pelas suas respostas, a maior distância entre a sua identidade atual e a desejada talvez esteja em: ${areas}. Compare o que você marcou nessas áreas com a vida ideal que você descreveu na Parte 2. Essa distância não é um defeito: é a rota.`]);
  }
  // 2. Padrão x crença x provas
  const crencas = [...M].map(id => PADRAO[id]).filter(p => p && p.c).slice(0, 4).map(p => `'${p.c}'`);
  if (crencas.length) out.push(["Padrão x crença x provas",
    `Algumas crenças que talvez sustentem os seus padrões: ${crencas.join(", ")}. O cérebro procura provas do que já acredita. Para cada crença, procure também 3 provas reais de que ela não é toda a verdade, e crie hoje uma prova pequena do comportamento novo.`]);
  // 3. Padrão x ganho
  if (M.size) out.push(["Padrão x possível ganho secundário",
    "Todo padrão que se repete talvez esteja entregando alguma coisa: alívio, conforto, proteção ou pertencimento. Na seção seguinte, você encontra os possíveis ganhos dos seus padrões, sempre como talvez, para refletir sem culpa."]);
  // 4. Sonho x teto x degrau
  if (tem(M, "teto", "quer_mais", "crencas_dinheiro") || (degraus().length > 1)) out.push(["Sonho x teto x próximo degrau",
    "O seu ponto atual é o começo da rota, não o teto da sua vida. Quando você se aproxima do teto conhecido, podem vir medo, culpa ou um imprevisto que te puxa de volta. O caminho é por degraus sustentados: mantenha o sonho grande e faça o próximo degrau pequeno e possível."]);
  // 5. Gatilho x resposta x ambiente
  if (tem(M, "impulso", "ansiedade", "comer_emocional", "comprar_impulso", "vicios", "raiva", "explosiva", "brigas")) out.push(["Gatilho x resposta nova x ambiente",
    "Os seus padrões de reação parecem ter um gatilho em comum: uma emoção que sobe rápido. Prepare antes o plano 'se acontecer isso, então eu faço aquilo', faça a pausa de 3 respirações e ajuste o ambiente para facilitar a resposta nova. Se escorregar, volte no dia seguinte, sem culpa."]);
  if (tem(M, "impulso", "explosiva") && tem(M, "ansiedade", "mente_acelerada")) out.push(["Impulso e ansiedade",
    "Agir por impulso talvez esteja ligado à ansiedade e à mente acelerada: quando a mente corre, a resposta sai antes da pausa. Isso pode aparecer no comer, no comprar, nas palavras e no corpo."]);
  // 6. Emocional x físico
  if (tem(M, "ansiedade", "comer_emocional", "desligar", "desanimo", "vicios", "anestesiar") && tem(M, "sono", "cansaco", "sedentarismo", "alimentacao", "dor")) out.push(["Emocional x corpo",
    "O seu emocional e o seu corpo parecem conversar: a ansiedade ou o cansaço emocional talvez apareçam no sono, na alimentação e na disposição. Cuidar de um ajuda o outro. Movimento leve, como yoga e caminhada, ajuda o humor, e um sono melhor ajuda a lidar com as emoções."]);
  // 7. Mental x financeiro
  if (tem(M, "procrastinacao", "comeca_nao_termina", "medo_arriscar", "impaciencia", "vida_corrida", "tudo_ou_nada") && tem(M, "nao_sabe", "sem_reserva", "teto", "evita_contas", "quer_mais", "medo_cobrar", "limite_cartao")) out.push(["Mente x dinheiro",
    "A forma como você lida com tarefas e decisões talvez esteja ligada ao seu momento financeiro. Adiar, começar e parar ou ter medo de arriscar costuma deixar o dinheiro no mesmo lugar. Um passo pequeno e diário com o dinheiro, como olhar o saldo por 5 minutos, já começa a mudar isso."]);
  // 8. Relacional x amor-próprio e limites
  if (tem(M, "aprovacao", "anular", "lixeira", "escuta_nunca", "responsavel_todos", "nao_diz_nao", "culpa", "sem_limite")) out.push(["Relações x amor-próprio e limites",
    "Em várias áreas aparece o mesmo papel: cuidar de todo mundo, agradar e dizer sim. O possível ganho é ser a pessoa querida e indispensável. O custo talvez seja o seu tempo, a sua energia e o seu cuidado consigo. Limites também são amor."]);
  if (tem(M, "responsavel_todos", "escuta_nunca", "nao_diz_nao", "aprovacao") && tem(M, "vida_corrida", "sedentarismo", "culpa")) out.push(["Cuidar de todos e não ter tempo para si",
    "Talvez a falta de tempo para você esteja ligada ao tanto que você cuida dos outros. Olhar a rotina como uma terceira pessoa pode mostrar o que é seu e o que pode ser dividido."]);
  // 9. Espiritual x valores
  if (A.esp_rel && A.esp_rel !== "ateia" && R.porArea.espiritual.length) out.push(["Espiritual x valores e desejo",
    "O vazio, o piloto automático ou a falta de propósito talvez estejam pedindo um olhar para o emocional e para o espiritual juntos. Do seu jeito e conforme a sua crença, uma prática diária de conexão pode trazer mais sentido para o resto do plano."]);
  if (tem(M, "vazio", "buscar_fora", "anestesiar") && tem(M, "comprar_impulso", "comer_emocional", "buscar_fora", "vicios")) out.push(["Vazio que nada preenche",
    "A ânsia de ter e o tédio de possuir: compra, come ou busca algo e, quando chega, o vazio volta. Talvez esteja tentando preencher um ponto emocional ou falte um propósito. Pergunta para refletir: você está feliz com a sua vida em todas as áreas?"]);
  if (tem(M, "raiva") && tem(M, "engolir", "cara_fechada")) out.push(["Talvez raiva guardada",
    "Engolir o que sente e, depois, sentir raiva fácil podem estar ligados: o que não é dito vai se acumulando. Comece escrevendo o que incomodou, e considere conversar com um psicólogo para olhar isso com cuidado."]);
  if (tem(M, "repete_relacao") && tem(M, "troca_trabalho")) out.push(["Padrões que mudam de endereço",
    "Mudar de relacionamento e repetir as mesmas brigas, mudar de trabalho e repetir os mesmos problemas. Talvez não seja o lugar, talvez seja o padrão que vai junto."]);
  if (tem(M, "comeca_nao_termina", "comeca_esporte") && tem(M, "impaciencia", "tudo_ou_nada")) out.push(["Começar, desanimar e parar",
    "Começar com empolgação e parar quando o resultado demora parece se repetir. A empolgação não sustenta a rotina: o que sustenta é uma versão pequena o bastante para os dias sem vontade."]);
  if (tem(M, "reclama") && tem(M, "vida_corrida")) out.push(["Reativa ou proativa?",
    "A rotina corrida e a reclamação talvez se alimentem. Para cada reclamação, pense em uma ação possível, mesmo pequena."]);
  // 10. Estrutura x frequência
  const tempo = (TEMPO.find(t => t.v === A.tempo) || {}).t || "o tempo que você tem";
  out.push(["A sua estrutura de hoje x frequência",
    `Você tem ${tempo.toLowerCase()} por dia. Por isso, os hábitos sugeridos cabem nesse tamanho. Frequência é repetição: ação pequena, com horário e lugar, ajuste no ambiente e registro da prova.` +
    (R.curto && R.top3.length ? ` Nosso conselho é começar por 3 áreas, para não se confundir: ${R.top3.map(a => a.nome.toLowerCase()).join(", ")}. Quando essas estiverem caminhando, siga para as outras.` : "")]);
  return out;
}

function degraus() {
  const atual = RENDA.find(r => r.id === A.renda), meta = RENDA.find(r => r.id === A.meta);
  if (!atual || !meta || meta.v <= atual.v) return [];
  const passos = [atual.v]; let v = atual.v;
  while (v < meta.v && passos.length < 8) {
    v = Math.min(meta.v, Math.round(v * 1.5 / 500) * 500);
    passos.push(v);
  }
  return passos;
}
const reais = v => "R$ " + v.toLocaleString("pt-BR");

/* ---------- PDF ---------- */
const COR = { marrom: [58, 42, 26], creme: [245, 239, 228], bege: [233, 222, 201], ouro: [198, 156, 99], ouroEsc: [154, 116, 63], branco: [255, 253, 249], linha: [216, 195, 165] };

function limpar(s) {
  return String(s || "")
    .replace(/[\u2014\u2013]/g, ",").replace(/[\u201C\u201D]/g, '"').replace(/[\u2018\u2019]/g, "'").replace(/\u2026/g, "...")
    .replace(/[^\x09\x0A\x0D\x20-\x7E\u00A0-\u00FF]/g, "").replace(/ +([,.;:!?])/g, "$1").replace(/ {2,}/g, " ").trim();
}

async function carregarImagem(url) {
  try {
    const r = await fetch(url); const b = await r.blob();
    return await new Promise(res => { const f = new FileReader(); f.onload = () => res(f.result); f.readAsDataURL(b); });
  } catch (e) { return null; }
}

async function gerarPDF() {
  const btn = $("#baixar"); btn.disabled = true; btn.textContent = "Gerando o seu Mapa...";
  try { await montarPDF(); } catch (e) { console.error(e); alert("Não foi possível gerar o PDF. Tente novamente ou use outro navegador."); }
  btn.disabled = false; btn.textContent = "Baixar o meu Mapa em PDF";
}

async function montarPDF() {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const W = 210, H = 297, MX = 20, LW = W - MX * 2;
  let y = 0;
  const R = analisar();
  const nome = limpar(A.nome);
  const logo = await carregarImagem("../logo-cor.png");
  const lupa = await carregarImagem("../marca-consultoria/simbolo.png");

  const fundo = () => { doc.setFillColor(...COR.creme); doc.rect(0, 0, W, H, "F"); };
  const cabec = () => {
    fundo();
    doc.setDrawColor(...COR.ouro); doc.setLineWidth(0.6); doc.line(MX, 14, W - MX, 14);
    doc.setFont("helvetica", "normal"); doc.setFontSize(8); doc.setTextColor(...COR.ouroEsc);
    doc.text("MAPA DE REPROGRAMAÇÃO · " + nome.toUpperCase(), MX, 11);
    doc.text("Reprogr(AME-SE)", W - MX, 11, { align: "right" });
    y = 24;
  };
  const novaPagina = () => { doc.addPage(); cabec(); };
  const garantir = h => { if (y + h > H - 20) novaPagina(); };
  const linhas = (txt, size, w) => { doc.setFontSize(size); return doc.splitTextToSize(limpar(txt), w || LW); };

  function titulo(txt, num) {
    if (y > 26) y += 6;
    garantir(26);
    if (num) { doc.setFont("helvetica", "bold"); doc.setFontSize(9); doc.setTextColor(...COR.ouroEsc); doc.text(num, MX, y); y += 10; }
    doc.setFont("helvetica", "bold"); doc.setTextColor(...COR.marrom);
    const l = linhas(txt, 18); doc.text(l, MX, y); y += l.length * 7.5 + 2;
    doc.setDrawColor(...COR.ouro); doc.setLineWidth(0.4); doc.line(MX, y, MX + 30, y); y += 7;
  }
  function sub(txt) {
    if (y > 26) y += 2.5;
    garantir(22); doc.setFont("helvetica", "bold"); doc.setTextColor(...COR.marrom);
    const l = linhas(txt, 12.5); doc.text(l, MX, y); y += l.length * 5.6 + 1.5;
  }
  function par(txt, o = {}) {
    if (!limpar(txt)) return;
    const estilo = o.italico ? "italic" : (o.negrito ? "bold" : "normal");
    const size = o.size || 10.5, lh = size * 0.47;
    const x = MX + (o.recuo || 0);
    doc.setFont("helvetica", estilo);
    const l = linhas(txt, size, LW - (o.recuo || 0));
    l.forEach(li => { garantir(lh + 1); doc.setFont("helvetica", estilo); doc.setFontSize(size); doc.setTextColor(...(o.cor || COR.marrom)); doc.text(li, x, y); y += lh; });
    y += o.depois == null ? 2.5 : o.depois;
  }
  function rotulo(r, txt) {
    if (!limpar(txt)) return;
    garantir(14);
    par(r, { negrito: true, size: 9.5, cor: COR.ouroEsc, depois: 0.8 });
    par(txt, { size: 10.5 });
  }
  function itens(lista, o = {}) {
    lista.filter(x => limpar(x)).forEach(it => {
      doc.setFont("helvetica", "normal");
      const l = linhas(it, 10.5, LW - 6);
      garantir(l.length * 5 + 1);
      doc.setFont("helvetica", "normal"); doc.setFontSize(10.5); doc.setTextColor(...COR.marrom);
      doc.setFillColor(...COR.ouro); doc.circle(MX + 1.5, y - 1.3, 0.9, "F");
      doc.text(l, MX + 6, y); y += l.length * 4.95 + 1.6;
    });
    y += o.depois == null ? 2 : o.depois;
  }
  function caixa(txt, tipo = "bege", tituloCx) {
    const fill = tipo === "marrom" ? COR.marrom : (tipo === "branco" ? COR.branco : COR.bege);
    const cor = tipo === "marrom" ? COR.creme : COR.marrom;
    doc.setFont("helvetica", tipo === "marrom" ? "italic" : "normal");
    const l = linhas(txt, 10.5, LW - 12);
    const lt = tituloCx ? linhas(tituloCx, 10.5, LW - 12) : [];
    const h = l.length * 4.95 + lt.length * 5 + 10;
    if (y > 26) y += 3;
    garantir(h + 3);
    doc.setFontSize(10.5);
    doc.setFillColor(...fill);
    if (tipo === "branco") { doc.setDrawColor(...COR.ouro); doc.setLineWidth(0.5); doc.roundedRect(MX, y, LW, h, 3, 3, "FD"); }
    else doc.roundedRect(MX, y, LW, h, 3, 3, "F");
    let yy = y + 7;
    if (lt.length) { doc.setFont("helvetica", "bold"); doc.setTextColor(...(tipo === "marrom" ? [240, 207, 158] : COR.ouroEsc)); doc.text(lt, MX + 6, yy); yy += lt.length * 5; }
    doc.setFont("helvetica", tipo === "marrom" ? "italic" : "normal"); doc.setTextColor(...cor);
    doc.text(l, MX + 6, yy);
    y += h + 8;
  }
  function botao(txt, url) {
    const bw = Math.min(LW, doc.getTextWidth ? 0 : 0) || 120, bh = 12, bx = (W - bw) / 2;
    if (y > 26) y += 1;
    garantir(bh + 4);
    doc.setFillColor(...COR.marrom); doc.roundedRect(bx, y, bw, bh, 6, 6, "F");
    doc.setFont("helvetica", "bold"); doc.setFontSize(11); doc.setTextColor(...COR.creme);
    doc.text(limpar(txt), W / 2, y + 7.6, { align: "center" });
    doc.link(bx, y, bw, bh, { url });
    y += bh + 5;
  }

  /* CAPA */
  fundo();
  if (logo) doc.addImage(logo, "PNG", (W - 90) / 2, 40, 90, 65);
  doc.setFont("helvetica", "bold"); doc.setTextColor(...COR.marrom); doc.setFontSize(24);
  doc.text(doc.splitTextToSize("Mapa de Reprogramação para Acessar a Nova Realidade", 150), W / 2, 130, { align: "center" });
  doc.setDrawColor(...COR.ouro); doc.setLineWidth(0.6); doc.line(W / 2 - 20, 156, W / 2 + 20, 156);
  doc.setFont("helvetica", "normal"); doc.setFontSize(13); doc.setTextColor(...COR.ouroEsc);
  doc.text("Nome: " + nome, W / 2, 168, { align: "center" });
  doc.setFontSize(10); doc.text("Gerado em " + new Date().toLocaleDateString("pt-BR"), W / 2, 176, { align: "center" });
  doc.setFontSize(9); doc.setTextColor(...COR.marrom);
  doc.text("RM-IA · Reprogr(AME-SE)", W / 2, 268, { align: "center" });
  doc.text("Querida Gratidão, por Amanda Moraes", W / 2, 274, { align: "center" });

  /* COMO LER */
  novaPagina();
  if (A.pd_risco) caixa("Você contou que tem tido pensamentos de que não vale a pena viver ou de se machucar. O que você sente importa, e você não precisa passar por isso sozinha ou sozinho. Por favor, fale hoje com alguém que pode te ouvir: " + CONTATOS[A.pais || "outro"].join(" "), "marrom", "Antes de tudo");
  titulo("Como ler o seu Mapa");
  par(`${nome.split(" ")[0]}, este Mapa foi montado pela RM-IA a partir das suas respostas e das anotações das aulas. Ele cruza a sua identidade atual, os padrões que se repetem, as crenças, os possíveis ganhos secundários, a sua realidade de hoje e os seus desejos.`);
  par("Tudo aqui é sugestão, para você ler, refletir e avaliar se faz sentido para a sua realidade. Se alguma sugestão não fizer sentido, pense em outro caminho a partir da sua situação. Os ganhos secundários aparecem sempre como talvez: são possibilidades, nunca afirmações sobre você.");
  par("Este Mapa não é diagnóstico e não substitui acompanhamento psicológico, médico, nutricional, financeiro ou de outro profissional. Quando a situação pede cuidado específico, buscar apoio também faz parte de cuidar da sua nova identidade.");
  caixa("Sempre haverá um programa rodando em você. Que rode o programa da vida que você quer viver.", "marrom");
  sub("O que você vai encontrar");
  itens(["1. Onde você está hoje", "2. Como os seus padrões se conectam", "3. O que talvez te mantenha aí", "4. Quem você quer ser", "5. Direcional do acesso da sua nova identidade", "6. Suas afirmações", "7. Quem pode te ajudar", "8. Seus próximos passos"]);

  /* 1. ONDE VOCÊ ESTÁ */
  novaPagina();
  titulo("Onde você está hoje", "PARTE 1");
  const est = [];
  const tempoTxt = (TEMPO.find(t => t.v === A.tempo) || {}).t;
  if (tempoTxt) est.push("Tempo livre por dia: " + tempoTxt.toLowerCase() + (A.horario && A.horario.length ? " (" + A.horario.join(", ").toLowerCase() + ")" : "") + ".");
  if (A.relacao) est.push("Relacionamento: " + A.relacao.toLowerCase() + ".");
  if (A.mora && A.mora.length) est.push("Mora: " + A.mora.join(", ").toLowerCase() + ".");
  if (A.casa) est.push("Responsabilidades da casa: " + ({ comigo: "ficam quase todas com você", divididas: "são divididas", outros: "ficam mais com outra pessoa" }[A.casa]) + ".");
  const trab = { clt: "CLT", pj: "PJ ou empreendendo", autonomo: "autônomo", publico: "serviço público", estudante: "estudando", sem: "sem trabalho no momento", aposentado: "aposentadoria" }[A.trabalho_tipo];
  if (trab) est.push("Trabalho: " + trab + ".");
  if (est.length) caixa(est.join(" "), "branco", "A sua estrutura de hoje");
  par("A nova identidade começa de quem você está sendo hoje, sem máscara e sem culpa.", { italico: true, cor: COR.ouroEsc });
  AREAS.forEach(a => {
    const lista = R.porArea[a.id];
    const mapa = A["mapa_" + a.id];
    if (a.id === "espiritual" && A.esp_rel === "ateia") return;
    sub(a.nome);
    if (!lista.length && !limpar(mapa)) { par("Você não marcou padrões nesta área. Que bom: observe o que já funciona e mantenha.", { cor: COR.ouroEsc }); return; }
    if (limpar(mapa)) rotulo("Nas suas palavras", mapa);
    lista.forEach(p => {
      garantir(20);
      par(p.n, { negrito: true, depois: 0.8 });
      par(p.l, { depois: 1 });
      if (p.c) par("Crença que talvez esteja por trás: '" + p.c + "'", { italico: true, cor: COR.ouroEsc });
    });
    y += 2;
  });
  if (limpar(A.aula1)) { sub("Os programas que você percebeu"); par(A.aula1); }
  if (limpar(A.aula3)) { sub("A crença que você trabalhou"); par(A.aula3); }

  /* 2. CRUZAMENTOS */
  novaPagina();
  titulo("Como os seus padrões se conectam", "PARTE 2");
  par("As áreas da vida estão interligadas. Estes cruzamentos mostram como uma área talvez alimente a outra, para você enxergar o todo.");
  cruzamentos(R).forEach(([t, txt]) => { sub(t); par(txt); });

  /* 3. GANHOS */
  novaPagina();
  titulo("O que talvez te mantenha aí", "PARTE 3");
  par("Ganho secundário é o benefício escondido de manter um padrão, mesmo quando ele dói. Na maior parte das vezes ele é inconsciente e funciona como proteção aprendida. Não é culpa, é informação.");
  const comGanho = [...R.M].map(id => PADRAO[id]).filter(p => p && p.g);
  if (comGanho.length) comGanho.forEach(p => { garantir(12); par(p.n, { negrito: true, depois: 0.8 }); par("Talvez o ganho seja " + p.g, { depois: 3 }); });
  else par("Você não marcou padrões com ganhos secundários. Se quiser, volte ao exercício da aula 'Por que você continua no mesmo lugar?'.");
  if (limpar(A.aula4)) rotulo("O que você anotou na aula", A.aula4);
  caixa("Para cada padrão, pergunte: como eu posso atender a essa necessidade de um jeito novo e mais saudável, sem precisar do padrão antigo?", "branco", "Para refletir");
  caixa("Todo padrão que se repete entrega alguma coisa a você. Descubra o que é e receba isso de um jeito novo.", "marrom");

  /* 4. QUEM VOCÊ QUER SER */
  novaPagina();
  titulo("Quem você quer ser", "PARTE 4");
  if (limpar(A.frase_identidade)) caixa(A.frase_identidade, "marrom", "A sua nova identidade em uma frase");
  par("A nova identidade não se cria do nada: ela se acessa. Primeiro ser, depois ter. É começar a pensar, escolher e agir a partir dessa versão, com as condições de hoje.");
  const ideais = AREAS.filter(a => limpar(A["ideal_" + a.id]));
  if (ideais.length) { sub("A sua vida ideal"); ideais.forEach(a => rotulo(a.nome, A["ideal_" + a.id])); }
  const lib = (A.liberdade || []).concat(limpar(A.liberdade_txt) ? [A.liberdade_txt] : []);
  if (lib.length) { sub("O que é liberdade para você"); itens(lib); }
  if (limpar(A.proposito) || (A.proposito_temas || []).length) {
    sub("Pistas do seu propósito");
    if (limpar(A.proposito)) par(A.proposito);
    if ((A.proposito_temas || []).length) par("Temas: " + A.proposito_temas.join(", ").toLowerCase() + ".", { cor: COR.ouroEsc });
    if (tem(R.M, "quer_mais") || (A.caminhos || []).some(c => ["Renda extra", "Empreender", "Mudar de área"].includes(c)))
      par("O que você faria até de graça, só por amor, pode ser o caminho para uma renda extra ou para empreender. Vale testar pequeno, nas horas vagas.", { italico: true });
  }
  const ae = [["Quem é", A.ae_quem], ["Ao acordar", A.ae_acorda], ["Como se veste", A.ae_veste], ["O que come e como cuida do corpo", A.ae_come], ["Esportes e práticas", A.ae_esporte],
    ["Decisões", A.ae_decisoes], ["Agenda", A.ae_agenda], ["Lugares", A.ae_lugares], ["Pessoas por perto", A.ae_pessoas], ["O que lê, assiste e escuta", A.ae_consome],
    ["Não abre mão de", A.ae_naoabre], ["Abre mão de", A.ae_abre], ["Não pode faltar", A.ae_faltar], ["Não deixa entrar", A.ae_naoentra]].filter(x => limpar(x[1]));
  if (ae.length) {
    sub("O seu alter ego");
    ae.forEach(([r, t]) => { garantir(12); par(r + ":", { negrito: true, size: 10, depois: 0.4 }); par(t, { depois: 1.6 }); });
  }
  sub("Imitar com as condições de hoje");
  par("Escolha 3 pedaços dessa vida para viver nesta semana, do tamanho que cabe hoje. Não é fingir ser outra pessoa: é treinar, na vida real, os comportamentos da versão que você quer acessar.");
  if ((A.ae_ideias || []).length) itens(A.ae_ideias);
  if (limpar(A.ae_comeca)) rotulo("Os 3 pedaços que você escolheu", A.ae_comeca);
  if (limpar(A.ae_pedestal)) caixa(`Você contou que '${limpar(A.ae_pedestal)}' parece de outro mundo. Esta semana, dê um passo para naturalizar isso: entre, conheça, sinta o ambiente como quem já pertence ali. Enquanto algo está no pedestal, não se alcança.`, "branco", "Tirar do pedestal");
  caixa("Primeiro ser, depois ter: a vida nova nasce das escolhas de quem você está se tornando.", "marrom");

  /* 5. DIRECIONAL */
  novaPagina();
  titulo("Direcional do acesso da sua nova identidade", "PARTE 5");
  par("Os hábitos abaixo foram escolhidos a partir do que você marcou em cada área e do seu tempo livre. Nos 3 meses: no mês 1, comece pequeno; no mês 2, aumente um pouco; no mês 3, consolide. Faltou um dia? Volte no dia seguinte, sem compensar dobrando.");
  if (R.curto && R.top3.length) caixa(`Nosso conselho é começar por 3 áreas, para não se confundir: ${R.top3.map(a => a.nome.toLowerCase()).join(", ")}. Quando essas estiverem caminhando, siga para as outras 3, e depois para as restantes. Todas já estão mapeadas abaixo.`, "branco", "Comece aos poucos");
  sub("Hábitos dos próximos 3 meses");
  const ajudas = new Map();
  AREAS.forEach(a => {
    if (a.id === "espiritual" && A.esp_rel === "ateia") return;
    const p = R.porArea[a.id].find(x => x.h1);
    const h1 = p ? p.h1 : HABITO_AREA[a.id][0], h2 = p ? p.h2 : HABITO_AREA[a.id][1];
    garantir(24);
    par(a.nome + (R.top3.includes(a) && R.curto ? "  (começar por aqui)" : ""), { negrito: true, depois: 0.8 });
    par((R.curto ? "Sugestão para você: " : "Versão curta: ") + h1, { recuo: 3, depois: 0.8 });
    par((R.curto ? "Quando tiver mais tempo: " : "Com mais tempo: ") + h2, { recuo: 3, depois: 3, cor: COR.ouroEsc });
    R.porArea[a.id].forEach(x => { if (x.aj) ajudas.set(x.aj, (ajudas.get(x.aj) || []).concat(x.n)); });
  });
  caixa("Para cada hábito: defina horário e lugar, ajuste o ambiente antes (o tênis na porta, o caderno na mesa) e registre a prova do dia com um X no calendário. Constância é voltar.", "branco", "Como sustentar");
  const dg = degraus();
  if (dg.length > 1) {
    sub("Degraus do seu dinheiro");
    par("Sonho se alcança por degraus sustentados, não por pulo. Um caminho possível, como direção e não como promessa:");
    par(dg.map(reais).join("  >  "), { negrito: true, cor: COR.ouroEsc });
    const alav = ["Organizar: contas em dia, cortar o que der e começar uma reserva, mesmo pequena."];
    const c = A.caminhos || [];
    if (c.includes("Crescer onde estou")) alav.push("Crescer onde está: conversar sobre promoção e fazer um curso que aumente o seu valor.");
    if (c.includes("Trocar de empresa")) alav.push("Trocar de empresa: atualizar o currículo e buscar vagas com salário maior.");
    if (c.includes("Renda extra") || c.length === 0) alav.push("Renda extra nas horas vagas: transformar uma habilidade em serviço ou trabalhar online.");
    if (c.includes("Empreender")) alav.push("Empreender aos poucos: testar uma ideia pequena antes de largar o que garante as contas.");
    if (c.includes("Mudar de área")) alav.push("Mudar de área: estudar a nova área nas horas vagas e conversar com quem já está nela.");
    if (c.includes("Reposicionar meu negócio")) alav.push("Reposicionar o negócio: revisar oferta, preço e comunicação.");
    if (A.trabalho_tipo === "clt") alav.push("Lembrete: no CLT, o salário tem um teto até a próxima promoção. Por isso, renda extra e reserva costumam ser alavancas importantes.");
    itens(alav);
    par("Primeiro passo (até 20 minutos): anotar todos os gastos desta semana e listar 3 coisas que você sabe fazer e pelas quais alguém pagaria.", { negrito: true });
    par("Isto não é consultoria financeira. Se fizer sentido, procure um curso de educação financeira ou um profissional.", { size: 9.5, cor: COR.ouroEsc });
  }
  sub("Hábitos para o próximo 1 ano");
  AREAS.forEach(a => { if (!(a.id === "espiritual" && A.esp_rel === "ateia")) { garantir(12); par(a.nome + ":", { negrito: true, size: 10, depois: 0.3 }); par(DIRECAO_1ANO[a.id], { depois: 1.8 }); } });
  sub("Hábitos para os próximos 5 anos");
  AREAS.forEach(a => { if (!(a.id === "espiritual" && A.esp_rel === "ateia")) { garantir(12); par(a.nome + ":", { negrito: true, size: 10, depois: 0.3 }); par(DIRECAO_5ANOS[a.id], { depois: 1.8 }); } });
  if (limpar(A.h3) || limpar(A.h12) || limpar(A.h60)) {
    sub("Nas suas palavras");
    rotulo("Em 3 meses", A.h3); rotulo("Em 1 ano", A.h12); rotulo("Em 5 anos", A.h60);
  }
  garantir(66);
  caixa("O primeiro passo são os 3 meses. Para um direcional mais aprofundado, você pode aplicar para a consultoria ou a mentoria da Amanda. Nos casos que precisarem, procure ajuda profissional e médica.", "bege");
  botao("Aplicar para consultoria ou mentoria", LINK_APLICAR);

  /* 6. AFIRMAÇÕES */
  novaPagina();
  titulo("Suas afirmações", "PARTE 6");
  const afs = new Set();
  [...R.M].forEach(id => { const p = PADRAO[id]; if (p && p.af) afs.add(p.af); });
  AREAS.forEach(a => { if (R.porArea[a.id].length || limpar(A["ideal_" + a.id])) afs.add(AFIRMACAO_AREA[a.id]); });
  if (limpar(A.frase_identidade)) afs.add(limpar(A.frase_identidade));
  if (afs.size < 5) ["Eu acesso a minha nova identidade um passo de cada vez.", "Eu repito o que me aproxima de quem eu quero ser.", "Eu sou suficiente enquanto aprendo."].forEach(x => afs.add(x));
  itens([...afs].slice(0, 18));
  caixa("Grave um áudio com a sua voz lendo estas afirmações, com calma, e escute todos os dias, antes de dormir. A aula do módulo O Criador ensina como montar o seu áudio de reprogramação.", "branco", "Como usar");
  par("Por que antes de dormir: na visão da hipnose, é quando estamos mais receptivas e receptivos. A ciência descreve essa transição para o sono (estado hipnagógico) como um momento de maior sugestionabilidade, mas ainda há pouco estudo sobre o efeito das afirmações.", { size: 9.5, cor: COR.ouroEsc });
  garantir(66);
  caixa("Prefere receber pronto, com filtros e música de fundo? Peça a sua reprogramação mental personalizada, feita pela Amanda a partir destas afirmações. É opcional e pago à parte.", "bege", "Quer o seu áudio pronto?");
  botao("Quero o meu áudio pronto", LINK_AUDIO);

  /* 7. QUEM PODE AJUDAR */
  novaPagina();
  titulo("Quem pode te ajudar", "PARTE 7");
  par("Você não precisa fazer tudo sozinha ou sozinho. Para os pontos que você marcou, estes profissionais podem complementar o seu caminho:");
  if (ajudas.size) [...ajudas.entries()].forEach(([aj, ns]) => { garantir(12); par(ns.join(", "), { negrito: true, size: 10, depois: 0.4 }); par(aj, { depois: 2.2 }); });
  else par("Psicólogo, médico, nutricionista, educador físico e educador financeiro são bons aliados sempre que você sentir necessidade.");
  if (A.pd_risco || R.M.has("desanimo") || R.M.has("vicios")) caixa(CONTATOS[A.pais || "outro"].join(" "), "marrom", "Contatos de apoio");

  /* 8. PRÓXIMOS PASSOS */
  garantir(50);
  sub("Seus próximos passos");
  itens(["Escolha um único foco para os próximos 7 dias.", "Defina o passo pequeno de hoje, com horário e lugar.", "Ajuste o ambiente para facilitar esse passo.", "Registre a prova do dia.", "No fim dos 7 dias, revise sem cobrança: o que repetiu, o que aprendeu e qual é o próximo passo possível."]);
  if (y > 26) y += 4;
  garantir(60);
  if (lupa) { doc.addImage(lupa, "PNG", (W - 18) / 2, y, 18, 18); y += 23; }
  doc.setFont("helvetica", "bold"); doc.setFontSize(18); doc.setTextColor(...COR.marrom);
  doc.text("Consultoria e Mentoria", W / 2, y, { align: "center" }); y += 5;
  doc.setDrawColor(...COR.ouro); doc.setLineWidth(0.5); doc.line(W / 2 - 10, y, W / 2 + 10, y); y += 6;
  doc.setFont("helvetica", "normal"); doc.setFontSize(10.5); doc.setTextColor(...COR.ouroEsc);
  doc.text("Vida | Negócio | Ambos", W / 2, y, { align: "center" }); y += 6;
  doc.setFontSize(7.5); doc.setTextColor(...COR.marrom); doc.setCharSpace(1.2);
  doc.text("QUERIDA GRATIDÃO", W / 2, y, { align: "center" }); doc.setCharSpace(0); y += 9;
  sub("Um direcional mais aprofundado");
  par("Quer que a Amanda olhe o seu caso pessoalmente? Escolha o formato que faz mais sentido:");
  par("Consultoria", { negrito: true, depois: 1 });
  itens(["Sessões pontuais ou em pacote.", "A Amanda entende o seu cenário, monta o plano de ação e você executa.", "Em média R$ 197 por sessão à vista, ou em até 12 vezes (com acréscimo da Hotmart).", "Condição especial a partir de 5 sessões."]);
  par("Mentoria", { negrito: true, depois: 1 });
  itens(["Acompanhamento de 6 meses a 1 ano.", "Um encontro por mês para ver o que evoluiu.", "R$ 5.000 à vista, ou em até 12 vezes (com acréscimo da Hotmart)."]);
  par("A aplicação é prévia: a Amanda entra em contato para uma conversa 1 a 1 e só depois envia o link de pagamento.", { italico: true, cor: COR.ouroEsc });
  botao("Aplicar para consultoria ou mentoria", LINK_APLICAR);
  caixa("Plano bom não cobra perfeição. Plano bom mostra o próximo passo possível.", "marrom");

  /* GRATIDÃO */
  novaPagina();
  titulo("Gratidão");
  const pn = nome.split(" ")[0];
  par(`${pn}, fico muito feliz que você chegou até aqui e que já está se preparando para acessar a sua nova identidade. Espero ter contribuído no seu processo de autoconhecimento e desenvolvimento.`);
  par("Se quiser seguir comigo, tenho os meus cursos de yoga e muitos conteúdos gratuitos: meditação toda semana no YouTube, conteúdos novos no Instagram, conteúdos exclusivos no canal de transmissão do direct e os nossos grupos no Telegram. Está tudo nos botões abaixo, caso você queira continuar nessa jornada comigo, de forma paga e mais aprofundada, ou gratuita.");
  par("Desejo que a sua jornada de se encontrar, se reprogramar e acessar a sua nova realidade seja linda, mesmo que, talvez, seja desafiadora. Não desista. Lembre da aula em que falamos que, às vezes, o padrão do passado puxa de volta. Perceba quando isso estiver acontecendo e siga o seu caminho.");
  par("Desejo uma reprogramação maravilhosa para você. Que a sua nova identidade floresça em todas as áreas da sua vida, e que você viva a vida que tanto quer e deseja há tanto tempo.");
  par("Gratidão pelo seu tempo e pelo seu investimento neste curso. Até a próxima.");
  y += 2;
  par("Namastê.", { italico: true, depois: 1 });
  par("Com carinho, Amanda", { negrito: true });
  LINKS_FINAIS.filter(l => l[1]).forEach(([t, u]) => botao(t, u));

  /* rodapé com número das páginas */
  const total = doc.getNumberOfPages();
  for (let i = 2; i <= total; i++) {
    doc.setPage(i); doc.setFont("helvetica", "normal"); doc.setFontSize(8); doc.setTextColor(...COR.ouroEsc);
    doc.text("RM-IA · Querida Gratidão, por Amanda Moraes", MX, H - 10);
    doc.text(String(i) + " / " + total, W - MX, H - 10, { align: "right" });
  }
  const arq = "Mapa-de-Reprogramacao-" + (nome.split(" ")[0] || "aluna").normalize("NFD").replace(/[^\w]/g, "") + ".pdf";
  doc.save(arq);
}

/* ---------- início ---------- */
(function () {
  const d = carregar();
  if (d) A = d.A;
  render();
})();
