"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { DIVISOES, STORAGE, type Divisao, type Perfil, type PlanoSalvo } from "@/lib/fichas";
import { gravar, ler, postar } from "@/lib/imagem";

const PADRAO: Perfil = {
  nome: "", idade: 25, sexo: "masculino", alturaCm: 170, pesoKg: 70,
  tempoTreino: "nunca", conheceMaquinas: "nao", objetivo: "hipertrofia",
  diasSemana: 3, minutosPorTreino: 60, local: "academia-completa",
  lesoes: "", preferencias: "", divisao: "ia",
};

const ETAPAS = ["Analisando seu perfil…", "Escolhendo a melhor divisão…", "Selecionando os exercícios…", "Ajustando séries e descanso…", "Quase pronto…"];

function Seg<K extends keyof Perfil>({ nome, valor, opcoes, onChange }: { nome: K; valor: Perfil[K]; opcoes: [Perfil[K], string][]; onChange: (v: Perfil[K]) => void }) {
  return (
    <div className="seg" role="radiogroup">
      {opcoes.map(([v, rot]) => (
        <label key={String(v)}>
          <input type="radio" name={String(nome)} checked={valor === v} onChange={() => onChange(v)} />
          <span>{rot}</span>
        </label>
      ))}
    </div>
  );
}

export default function PerfilPage() {
  const router = useRouter();
  const [p, setP] = useState<Perfil>(PADRAO);
  const [enviando, setEnviando] = useState(false);
  const [etapa, setEtapa] = useState(0);
  const [erro, setErro] = useState<string | null>(null);
  const [temPerfil, setTemPerfil] = useState(false);

  useEffect(() => {
    const salvo = ler<Perfil>(STORAGE.perfil);
    if (salvo) { setP({ ...PADRAO, ...salvo }); setTemPerfil(true); }
  }, []);

  useEffect(() => {
    if (!enviando) return;
    const t = setInterval(() => setEtapa((e) => Math.min(e + 1, ETAPAS.length - 1)), 7000);
    return () => clearInterval(t);
  }, [enviando]);

  const muda = <K extends keyof Perfil>(k: K) => (v: Perfil[K]) => setP((x) => ({ ...x, [k]: v }));
  const num = (k: "idade" | "alturaCm" | "pesoKg") => (e: React.ChangeEvent<HTMLInputElement>) =>
    setP((x) => ({ ...x, [k]: Number(e.target.value.replace(",", ".")) }));

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    const perfil = { ...p, nome: p.nome.trim() };
    gravar(STORAGE.perfil, perfil);
    setEnviando(true); setEtapa(0); setErro(null);
    const r = await postar<PlanoSalvo>("/api/fichas/gerar", perfil);
    if (r.ok) { gravar(STORAGE.plano, r.dados); router.push("/fichas"); }
    else { setErro(r.erro); setEnviando(false); }
  }

  return (
    <>
      <h1 className="titulo">{temPerfil ? <>Seu <span className="p">perfil</span></> : <>Vamos te <span className="p">conhecer</span></>}</h1>
      <p className="lead">Com base no seu perfil, o seu personal monta pelo menos 3 fichas. Fica salvo só neste celular.</p>

      <form className="form" onSubmit={enviar}>
        <section className="card">
          <h2>👤 Sobre você</h2>
          <label className="campo"><span>Seu nome</span>
            <input value={p.nome} onChange={(e) => muda("nome")(e.target.value)} required maxLength={60} autoComplete="given-name" />
          </label>
          <div className="grid3">
            <label className="campo"><span>Idade</span><input type="number" inputMode="numeric" min={14} max={90} required value={p.idade} onChange={num("idade")} /></label>
            <label className="campo"><span>Altura (cm)</span><input type="number" inputMode="numeric" min={120} max={230} required value={p.alturaCm} onChange={num("alturaCm")} /></label>
            <label className="campo"><span>Peso (kg)</span><input type="number" inputMode="decimal" min={30} max={250} step="0.1" required value={p.pesoKg} onChange={num("pesoKg")} /></label>
          </div>
          <span className="legenda">Sexo</span>
          <Seg nome="sexo" valor={p.sexo} onChange={muda("sexo")} opcoes={[["masculino", "Masculino"], ["feminino", "Feminino"], ["outro", "Prefiro não dizer"]]} />
        </section>

        <section className="card">
          <h2>🎯 Seu treino</h2>
          <span className="legenda">Objetivo principal</span>
          <Seg nome="objetivo" valor={p.objetivo} onChange={muda("objetivo")} opcoes={[["hipertrofia", "Ganhar massa"], ["emagrecimento", "Emagrecer"], ["forca", "Ganhar força"], ["condicionamento", "Condicionamento"], ["saude", "Saúde"]]} />
          <span className="legenda">Há quanto tempo você treina?</span>
          <Seg nome="tempoTreino" valor={p.tempoTreino} onChange={muda("tempoTreino")} opcoes={[["nunca", "Nunca"], ["menos-de-6-meses", "Menos de 6 meses"], ["6-meses-a-2-anos", "6 meses a 2 anos"], ["mais-de-2-anos", "Mais de 2 anos"]]} />
          <span className="legenda">Conhece as máquinas da academia?</span>
          <Seg nome="conheceMaquinas" valor={p.conheceMaquinas} onChange={muda("conheceMaquinas")} opcoes={[["nao", "Quase nenhuma"], ["algumas", "Algumas"], ["sim", "Conheço bem"]]} />
          <span className="legenda">Onde você treina?</span>
          <Seg nome="local" valor={p.local} onChange={muda("local")} opcoes={[["academia-completa", "Academia completa"], ["academia-basica", "Academia pequena"], ["casa", "Em casa"]]} />
          <div className="grid2">
            <label className="campo"><span>Dias por semana</span>
              <select value={p.diasSemana} onChange={(e) => muda("diasSemana")(Number(e.target.value))}>
                {[1, 2, 3, 4, 5, 6, 7].map((d) => <option key={d} value={d}>{d} {d === 1 ? "dia" : "dias"}</option>)}
              </select>
            </label>
            <label className="campo"><span>Tempo por treino</span>
              <select value={p.minutosPorTreino} onChange={(e) => muda("minutosPorTreino")(Number(e.target.value))}>
                {[30, 45, 60, 75, 90, 120].map((m) => <option key={m} value={m}>{m} min</option>)}
              </select>
            </label>
          </div>
          <label className="campo"><span>Tem alguma lesão ou dor? (deixe vazio se não)</span>
            <textarea rows={2} maxLength={300} value={p.lesoes} onChange={(e) => muda("lesoes")(e.target.value)} placeholder="Ex.: dor no joelho direito ao agachar" />
          </label>
          <label className="campo"><span>Preferências (opcional)</span>
            <textarea rows={2} maxLength={300} value={p.preferencias} onChange={(e) => muda("preferencias")(e.target.value)} placeholder="Ex.: quero focar em glúteos; não gosto de esteira" />
          </label>
        </section>

        <section className="card">
          <h2>🧩 Como dividir as fichas?</h2>
          <p className="muted">Escolha uma divisão ou deixe a IA escolher a melhor lógica para você.</p>
          <div className="opcoes" role="radiogroup">
            {(Object.entries(DIVISOES) as [Divisao, (typeof DIVISOES)[Divisao]][]).map(([k, d]) => (
              <label key={k} className="opcao">
                <input type="radio" name="divisao" checked={p.divisao === k} onChange={() => muda("divisao")(k)} />
                <b>{k === "ia" ? "✨ " : ""}{d.nome}</b>
                <small>{d.desc}</small>
              </label>
            ))}
          </div>
        </section>

        <button type="submit" className="btn grande" disabled={enviando || !p.nome.trim()}>
          {enviando ? ETAPAS[etapa] : temPerfil ? "Salvar e montar novas fichas" : "Montar minhas fichas"}
        </button>
        {enviando ? <p className="muted" aria-live="polite">Isso leva de 20 a 60 segundos.</p> : null}
        {erro ? <p className="erro" role="alert">{erro}</p> : null}
        <p className="nota-mini">As fichas são geradas por IA e não substituem a orientação de um profissional de Educação Física.</p>
      </form>
    </>
  );
}
