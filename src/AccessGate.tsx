type GateMode = 'idle' | 'checking' | 'blocked' | 'error';

export function AgeGate({done, mode}: {done: () => void; mode: GateMode}) {
  const blocked = mode === 'blocked';
  const error = mode === 'error';
  const checking = mode === 'checking';
  return <div className="age-screen">
    {!blocked && <div className="age-brand">aninha<span>delarosa</span></div>}
    <div className="age-card" role="status" aria-live="polite">
      {blocked && <div className="age-card-brand">aninha<span>delarosa</span></div>}
      {(blocked || error) && <div className="access-mark" aria-hidden="true"><span>×</span></div>}
      {!blocked && !error && <div className="age-mark"><img src="/profile.webp" alt="Foto de perfil de Aninha Delarosa" /></div>}
      <p className="eyebrow">{blocked ? 'DISPONIBILIDADE' : error ? 'VERIFICAÇÃO DE ACESSO' : 'CONFIRMAÇÃO DE IDADE'}</p>
      <h1>{blocked ? 'Conteúdo indisponível' : error ? 'Não foi possível verificar o acesso' : 'Você tem 18 anos ou mais?'}</h1>
      <p className="muted">{blocked ? 'No momento, este conteúdo não está disponível para sua região.' : error ? 'Não foi possível verificar sua disponibilidade de acesso. Tente novamente.' : 'Este espaço apresenta prévias de conteúdo destinadas exclusivamente a adultos. Confirme sua idade para continuar.'}</p>
      {blocked ? <button className="gate-exit" onClick={() => { location.href = 'about:blank'; }}>Sair</button> : <>
        <button className="primary-button wide" onClick={done} disabled={checking}>{checking ? <><span className="gate-spinner" aria-hidden="true" />Verificando acesso...</> : error ? 'Tentar novamente' : 'Sim, tenho 18 anos · continuar'}</button>
        {!error && <button className="gate-exit" onClick={() => { location.href = 'about:blank'; }}>Não, sair</button>}
      </>}
      {!blocked && <p className="legal-line">Ao continuar, você confirma ser maior de idade e aceita a <a href="/privacidade">política de privacidade</a>.</p>}
    </div>
    <span className="age-foot">ANINHA DELAROSA · CONTEÚDO PARA ADULTOS</span>
  </div>;
}

export function PrivacyPage() {
  return <main className="age-screen">
    <div className="age-brand">aninha<span>delarosa</span></div>
    <article className="age-card privacy-page">
      <p className="eyebrow">PRIVACIDADE</p>
      <h1>Privacidade e acesso</h1>
      <p className="muted">O site não solicita GPS, telefone, cadastro ou permissão de localização. A confirmação de idade libera o acesso ao feed.</p>
      <p className="muted">Após a confirmação, o servidor usa um cookie HttpOnly assinado e temporário para autorizar o carregamento das publicações. Não usamos fingerprinting nem rastreamento publicitário.</p>
      <a className="primary-button wide privacy-back" href="/">Voltar</a>
    </article>
    <span className="age-foot">ANINHA DELAROSA · PRIVACIDADE</span>
  </main>;
}
