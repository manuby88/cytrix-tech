/* Checkout: PayPal (PayPal wallet + Visa/Mastercard cards) and Google Pay.
   Settings and prices live in config.js. */
(function(){
  var CFG=window.CYTRIX_PAY; if(!CFG) return;
  var PP=CFG.paypal||{}, ITEMS=CFG.items, $=function(id){return document.getElementById(id)};
  var money=function(n){return '$'+Number(n).toLocaleString('en-US',{minimumFractionDigits:0,maximumFractionDigits:2})};
  var modal=$('checkout'), current=null, sdkPromise=null, gpayPromise=null;

  /* ---- prices on the page ---- */
  document.querySelectorAll('.service-buy').forEach(function(b){var it=ITEMS[b.dataset.item];if(it)b.querySelector('[data-price]').textContent=money(it.price)});

  /* ---- "ask first" links preselect the contact form ---- */
  function toContact(name,msg){
    var f=document.querySelector('.contact-form');if(!f)return;
    var s=f.querySelector('select[name=service]');if(s&&name)s.value=name;
    var t=f.querySelector('textarea[name=message]');if(t&&msg)t.value=msg;
    $('contact').scrollIntoView({behavior:'smooth'});
  }
  document.querySelectorAll('[data-ask]').forEach(function(a){a.addEventListener('click',function(){toContact(a.dataset.ask,'')})});

  /* ---- open / close ---- */
  document.querySelectorAll('[data-pay]').forEach(function(btn){btn.addEventListener('click',function(){open(btn.dataset.pay)})});
  modal.addEventListener('click',function(e){if(e.target.hasAttribute('data-close'))close()});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!modal.hidden)close()});
  function close(){modal.hidden=true;document.body.style.overflow='';$('paypal-buttons').innerHTML='';$('gpay-button').innerHTML=''}

  function open(key){
    var it=ITEMS[key];if(!it)return;current={key:key,item:it};
    $('co-title').textContent=it.name;$('co-type').textContent=it.type+' · one-time payment';$('co-amt').textContent=money(it.price);
    $('co-form').hidden=false;$('co-done').hidden=true;$('co-err').hidden=true;
    $('paypal-buttons').innerHTML='';$('gpay-button').innerHTML='';
    modal.hidden=false;document.body.style.overflow='hidden';
    if(!PP.clientId){showErr('Online payment is not switched on yet: add your PayPal Client ID in config.js. (Setup steps are in README.md.)');$('co-wait').hidden=true;return}
    $('co-wait').hidden=false;
    loadSdk().then(function(){renderButtons();if(PP.useServer)renderGooglePay()}).catch(function(e){showErr('Could not load PayPal. Check your connection and try again.')}).then(function(){$('co-wait').hidden=true});
  }
  function showErr(m){var e=$('co-err');e.textContent=m;e.hidden=false}
  function valid(){
    var n=$('co-name').value.trim(),m=$('co-email').value.trim();
    if(!n||!/^\S+@\S+\.\S+$/.test(m)){showErr('Please enter your name and a valid email first.');return false}
    $('co-err').hidden=true;return true;
  }

  /* ---- load PayPal SDK once ---- */
  function loadScript(src,attrs){return new Promise(function(res,rej){var s=document.createElement('script');s.src=src;Object.keys(attrs||{}).forEach(function(k){s.setAttribute(k,attrs[k])});s.onload=res;s.onerror=rej;document.head.appendChild(s)})}
  function loadSdk(){
    if(sdkPromise)return sdkPromise;
    var comps='buttons'+(PP.useServer?',googlepay':'');
    var url='https://www.paypal.com/sdk/js?client-id='+encodeURIComponent(PP.clientId)+'&currency='+CFG.currency+'&intent=capture&components='+comps+'&enable-funding=card';
    sdkPromise=loadScript(url);return sdkPromise;
  }

  /* ---- server calls (secure mode) ---- */
  function post(path,body){return fetch('/.netlify/functions/'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}).then(function(r){return r.json().then(function(j){if(!r.ok)throw new Error(j.error||'Server error');return j})})}
  function createOrder(data,actions){
    var info={item:current.key,name:$('co-name').value.trim(),email:$('co-email').value.trim()};
    if(PP.useServer)return post('create-order',info).then(function(j){return j.id});
    return actions.order.create({purchase_units:[{description:'CYTRIX - '+current.item.name,custom_id:info.email,amount:{currency_code:CFG.currency,value:current.item.price.toFixed(2)}}]});
  }
  function capture(orderID,actions){
    return (PP.useServer?post('capture-order',{orderID:orderID}):actions.order.capture()).then(function(r){return r});
  }

  /* ---- PayPal + card buttons ---- */
  function renderButtons(){
    paypal.Buttons({
      style:{layout:'vertical',shape:'rect',label:'pay',height:46},
      onClick:function(d,a){return valid()?a.resolve():a.reject()},
      createOrder:createOrder,
      onApprove:function(data,actions){return capture(data.orderID,actions).then(function(){success(data.orderID)})},
      onCancel:function(){showErr('Payment cancelled. You have not been charged.')},
      onError:function(){showErr('Something went wrong with the payment. You have not been charged — please try again.')}
    }).render('#paypal-buttons');
  }

  /* ---- Google Pay through PayPal (secure mode only) ---- */
  function renderGooglePay(){
    if(!window.paypal||!paypal.Googlepay)return;
    (gpayPromise||(gpayPromise=loadScript('https://pay.google.com/gp/p/js/pay.js'))).then(function(){
      var gp=paypal.Googlepay();
      return gp.config().then(function(cfg){
        var client=new google.payments.api.PaymentsClient({
          environment:PP.env==='live'?'PRODUCTION':'TEST',
          paymentDataCallbacks:{onPaymentAuthorized:function(pd){return authorized(gp,pd)}}
        });
        return client.isReadyToPay({apiVersion:2,apiVersionMinor:0,allowedPaymentMethods:cfg.allowedPaymentMethods}).then(function(r){
          if(!r.result)return;
          var b=client.createButton({buttonType:'pay',buttonSizeMode:'fill',onClick:function(){
            if(!valid())return;
            client.loadPaymentData({apiVersion:2,apiVersionMinor:0,allowedPaymentMethods:cfg.allowedPaymentMethods,merchantInfo:cfg.merchantInfo,
              callbackIntents:['PAYMENT_AUTHORIZATION'],
              transactionInfo:{currencyCode:CFG.currency,totalPriceStatus:'FINAL',totalPrice:current.item.price.toFixed(2),countryCode:'US'}
            }).catch(function(e){if(e&&e.statusCode!=='CANCELED')showErr('Google Pay could not complete the payment.')});
          }});
          $('gpay-button').appendChild(b);
        });
      });
    }).catch(function(){/* Google Pay not available – other methods still work */});
  }
  function authorized(gp,pd){
    var orderID;
    return createOrder().then(function(id){orderID=id;
      return gp.confirmOrder({orderId:id,paymentMethodData:pd.paymentMethodData})}).then(function(c){
      if(c.status==='APPROVED')return;
      if(c.status==='PAYER_ACTION_REQUIRED')return gp.initiatePayerAction({orderId:orderID}); /* 3-D Secure challenge */
      throw new Error('declined');
    }).then(function(){return capture(orderID)}).then(function(){success(orderID);return{transactionState:'SUCCESS'}})
    .catch(function(){return{transactionState:'ERROR',error:{intent:'PAYMENT_AUTHORIZATION',message:'Payment could not be completed. You have not been charged.',reason:'PAYMENT_DATA_INVALID'}}});
  }

  /* ---- success ---- */
  function success(orderID){
    $('co-form').hidden=true;$('co-done').hidden=false;
    $('co-receipt').textContent=current.item.name+' — '+money(current.item.price)+' USD · PayPal order '+orderID;
    try{ /* keep a record in Netlify Forms (works once deployed on Netlify) */
      var f=new URLSearchParams({'form-name':'order',item:current.item.name,amount:current.item.price,customer:$('co-name').value,email:$('co-email').value,paypal_order:orderID});
      fetch('/',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:f.toString()});
    }catch(e){}
  }
})();
