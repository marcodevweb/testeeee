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
      <h1>Como verificamos o acesso</h1>
      <p className="muted">Para aplicar a restrição regional, o provedor de hospedagem estima país, estado e cidade a partir do endereço IP da conexão. O site não solicita GPS, telefone, cadastro ou permissão de localização.</p>
      <p className="muted">A localização por IP é aproximada: redes móveis, VPNs e proxies podem apontar outra cidade ou região. Ela não identifica o DDD real de um telefone. Se a localização não puder ser determinada com precisão suficiente, o conteúdo permanece indisponível até uma nova tentativa.</p>
      <p className="muted">O provedor recebe o endereço IP para realizar essa estimativa; este aplicativo não armazena IPs completos. Após uma verificação permitida, o servidor mantém somente um cookie HttpOnly assinado por até 20 minutos, vinculado a um resumo criptográfico da região verificada. Não usamos fingerprinting nem rastreamento publicitário.</p>
      <a className="primary-button wide privacy-back" href="/">Voltar</a>
    </article>
    <span className="age-foot">ANINHA DELAROSA · PRIVACIDADE</span>
  </main>;
}
