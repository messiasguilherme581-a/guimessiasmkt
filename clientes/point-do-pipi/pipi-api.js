/* Comunicação com o banco (Supabase). Sem config.js a página roda em modo demonstração, só no aparelho. */
(function(){
  var C = window.PIPI_CFG;
  var P = window.PIPI = { enabled: !!(C && C.url && C.key && C.slug), cfg: C };
  if(!P.enabled) return;

  var TEXTOS = {
    sessao_invalida: "Sua sessão acabou. Entre de novo com o PIN.",
    sem_permissao: "Você não tem permissão para isso.",
    loja_nao_encontrada: "Loja não encontrada.",
    tipo_invalido: "Escolha retirada ou entrega.",
    nome_obrigatorio: "Coloque o nome.",
    telefone_invalido: "Confira o WhatsApp com DDD.",
    entrega_indisponivel: "A loja não está fazendo entrega agora. Escolha retirada.",
    endereco_incompleto: "Preencha rua, número e bairro.",
    pedido_minimo: "O pedido não atingiu o mínimo para entrega.",
    pagamento_invalido: "Essa forma de pagamento não é aceita pela loja.",
    muitos_pedidos: "Muitos pedidos seguidos com este telefone. Aguarde alguns minutos.",
    pedido_vazio: "O pedido está vazio.",
    quantidade_invalida: "Quantidade inválida.",
    produto_inexistente: "Um item do seu pedido saiu do cardápio. Atualize a página e confira o pedido.",
    produto_esgotado: "esgotou. Atualize a página e confira o pedido.",
    opcao_invalida: "O cardápio mudou. Atualize a página e confira as opções do pedido.",
    opcoes_invalidas: "Falta escolher ou há opções demais em:",
    pedido_inexistente: "Pedido não encontrado.",
    mesa_fechada: "A mesa está fechada. Abra a mesa antes de lançar.",
    mesa_inexistente: "Mesa não encontrada.",
    ultimo_gerente: "Precisa sobrar pelo menos um gerente ativo.",
    nao_pode_excluir_voce: "Você não pode excluir o seu próprio acesso.",
    pin_invalido: "O PIN precisa ter 4 números.",
    config_invalida: "O cardápio está num formato inválido."
  };
  function traduz(msg){
    var cod = String(msg||"").split(":")[0].trim(), resto = String(msg||"").split(":").slice(1).join(":").trim();
    var t = TEXTOS[cod];
    if(!t) return "Não foi possível concluir. Tente de novo.";
    if(cod==="produto_esgotado" || cod==="opcoes_invalidas") return resto ? (resto + " " + t) : t;
    return t;
  }
  function cab(extra){
    var h = { "apikey": C.key, "Content-Type": "application/json" };
    if(String(C.key).indexOf("sb_")!==0) h["Authorization"] = "Bearer " + C.key;
    if(extra) for(var k in extra) h[k]=extra[k];
    return h;
  }
  function falhaRede(){ var er = new Error("Sem conexão com a internet. Confira e tente de novo."); er.rede = true; return er; }

  P.rpc = function(nome, args, opts){
    var ctrl = new AbortController(), t = setTimeout(function(){ ctrl.abort(); }, (opts && opts.timeout) || 20000);
    return fetch(C.url + "/rest/v1/rpc/" + nome, { method:"POST", headers: cab(), body: JSON.stringify(args||{}), signal: ctrl.signal })
      .catch(function(){ throw falhaRede(); })
      .then(function(r){
        clearTimeout(t);
        return r.text().then(function(txt){
          var j = null; try{ j = txt ? JSON.parse(txt) : null; }catch(e){}
          if(!r.ok){
            var msg = (j && j.message) || "";
            var er = new Error(traduz(msg)); er.status = r.status; er.codigo = String(msg).split(":")[0].trim(); throw er;
          }
          return j;
        });
      }, function(e){ clearTimeout(t); throw e; });
  };

  /* Envia uma foto (data URL JPEG/PNG/WebP) e devolve o endereço público dela. Só gerente. */
  P.subirFoto = function(token, dataUrl){
    var m = /^data:(image\/[a-z]+);base64,(.+)$/.exec(dataUrl || "");
    if(!m) return Promise.reject(new Error("Foto inválida."));
    return fetch(C.url + "/functions/v1/pipi-upload", { method:"POST", headers: cab(), body: JSON.stringify({ token: token, dados: m[2] }) })
      .catch(function(){ throw falhaRede(); })
      .then(function(r){ return r.json().catch(function(){ return {}; }).then(function(j){
        if(!r.ok || !j.url){
          var msg = { nao_autorizado:"Sua sessão acabou. Entre de novo.", sem_permissao:"Só o gerente pode enviar fotos.", arquivo_grande:"A foto é grande demais.", formato_invalido:"Formato de foto não aceito (use JPG, PNG ou WebP)." }[j.erro] || "Não consegui enviar a foto. Tente de novo.";
          var er = new Error(msg); er.status = r.status; throw er;
        }
        return j.url;
      }); });
  };
})();
