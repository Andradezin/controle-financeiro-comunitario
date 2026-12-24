const CHAVE = "controle_financeiro_comunitario_v1";
let lancamentos = JSON.parse(localStorage.getItem(CHAVE) || "[]");

const form = document.getElementById("form-lancamento");
const lista = document.getElementById("lista-lancamentos");
const elEntradas = document.getElementById("total-entradas");
const elSaidas = document.getElementById("total-saidas");
const elSaldo = document.getElementById("saldo");

function formatarBRL(valor) {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function salvarERenderizar() {
  localStorage.setItem(CHAVE, JSON.stringify(lancamentos));

  let entradas = 0;
  let saidas = 0;
  lista.innerHTML = "";

  lancamentos.forEach((item) => {
    if (item.tipo === "entrada") entradas += item.valor;
    else saidas += item.valor;

    const li = document.createElement("li");
    const sinal = item.tipo === "entrada" ? "+" : "-";
    li.innerHTML = `
      <div>
        <strong>${item.descricao}</strong><br />
        <small>${item.data}</small>
      </div>
      <span class="${item.tipo === "entrada" ? "valor-entrada" : "valor-saida"}">
        ${sinal} ${formatarBRL(item.valor)}
      </span>
    `;
    lista.appendChild(li);
  });

  elEntradas.textContent = formatarBRL(entradas);
  elSaidas.textContent = formatarBRL(saidas);
  elSaldo.textContent = formatarBRL(entradas - saidas);
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const descricao = document.getElementById("descricao").value.trim();
  const valor = parseFloat(document.getElementById("valor").value);
  const tipo = document.getElementById("tipo").value;
  if (!descricao || Number.isNaN(valor) || valor <= 0) return;

  lancamentos.unshift({
    descricao,
    valor,
    tipo,
    data: new Date().toLocaleString("pt-BR")
  });
  form.reset();
  salvarERenderizar();
});

document.getElementById("btn-exportar").addEventListener("click", () => {
  const linhas = ["Data;Descricao;Tipo;Valor"];
  lancamentos.forEach((i) => linhas.push(`${i.data};${i.descricao};${i.tipo};${i.valor}`));
  const blob = new Blob([linhas.join("\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "controle-financeiro.csv";
  a.click();
  URL.revokeObjectURL(url);
});

document.getElementById("btn-limpar").addEventListener("click", () => {
  if (!confirm("Apagar todos os lançamentos?")) return;
  lancamentos = [];
  salvarERenderizar();
});

salvarERenderizar();
