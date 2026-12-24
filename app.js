const CHAVE = "caixa_facil_v3";
let lancamentos = JSON.parse(localStorage.getItem(CHAVE) || "[]");
let tipoAtual = "entrada";

const form = document.getElementById("form-lancamento");
const btnEntrada = document.getElementById("btn-entrada");
const btnSaida = document.getElementById("btn-saida");
const lista = document.getElementById("lista-lancamentos");
const elEntradas = document.getElementById("total-entradas");
const elSaidas = document.getElementById("total-saidas");
const elSaldo = document.getElementById("saldo");

function setTipo(tipo) {
  tipoAtual = tipo;
  btnEntrada.className = "tipo-btn" + (tipo === "entrada" ? " ativo-verde" : "");
  btnSaida.className = "tipo-btn" + (tipo === "saida" ? " ativo-vermelho" : "");
}

btnEntrada.addEventListener("click", () => setTipo("entrada"));
btnSaida.addEventListener("click", () => setTipo("saida"));

function brl(v) {
  return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function render() {
  localStorage.setItem(CHAVE, JSON.stringify(lancamentos));
  let entradas = 0;
  let saidas = 0;
  lista.innerHTML = "";

  if (!lancamentos.length) {
    lista.innerHTML = '<p class="vazio">Nada anotado ainda.</p>';
  } else {
    lancamentos.forEach((item) => {
      const ganho = item.tipo === "entrada";
      if (ganho) entradas += item.valor;
      else saidas += item.valor;

      const li = document.createElement("li");
      li.innerHTML = `
        <div>
          <span class="nome">${item.descricao}</span>
          <span class="hora">${item.data}</span>
        </div>
        <span class="${ganho ? "mais" : "menos"}">${ganho ? "+" : "-"} ${brl(item.valor)}</span>
      `;
      lista.appendChild(li);
    });
  }

  elEntradas.textContent = brl(entradas);
  elSaidas.textContent = brl(saidas);
  elSaldo.textContent = brl(entradas - saidas);
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const descricao = document.getElementById("descricao").value.trim();
  const valor = parseFloat(document.getElementById("valor").value);
  if (!descricao || Number.isNaN(valor) || valor <= 0) return;

  lancamentos.unshift({
    descricao,
    valor,
    tipo: tipoAtual,
    data: new Date().toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" })
  });
  form.reset();
  setTipo("entrada");
  render();
});

document.getElementById("btn-exportar").addEventListener("click", () => {
  const linhas = ["Data;Tipo;Descricao;Valor"];
  lancamentos.forEach((i) => linhas.push(`${i.data};${i.tipo === "entrada" ? "Ganhei" : "Gastei"};${i.descricao};${i.valor}`));
  const blob = new Blob(["\uFEFF" + linhas.join("\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "caixa-facil.csv";
  a.click();
  URL.revokeObjectURL(url);
});

document.getElementById("btn-limpar").addEventListener("click", () => {
  if (!confirm("Apagar tudo?")) return;
  lancamentos = [];
  render();
});

render();
