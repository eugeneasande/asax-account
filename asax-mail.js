/* ASAX MAIL v3.1 · professional mail client: folders, bulk actions, delivery & security details, forward, print, .eml, chip recipients, autosave drafts. Visible only when ASAX FINANCE is linked and ASAX PAY is on. */
(function(){
if(window.__asaxMail)return;window.__asaxMail=1;
const css=`
svg.mxi{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;flex:none}
.mx-app{display:grid;grid-template-columns:215px minmax(300px,380px) 1fr;gap:14px;align-items:start}
.mx-side{padding:14px;position:sticky;top:12px}
.mx-side .btn.primary{width:100%;justify-content:center;gap:8px;padding:12px 14px;margin-bottom:14px}
.mx-fo{display:flex;flex-direction:column;gap:2px}
.mx-fo button,.mx-ad2 button{display:flex;align-items:center;gap:11px;width:100%;background:none;border:0;color:var(--text-2);padding:9px 11px;border-radius:12px;cursor:pointer;font-size:13.5px;text-align:left;transition:.2s var(--ease)}
.mx-fo button:hover,.mx-ad2 button:hover{background:rgba(127,127,140,.1);color:var(--text)}
.mx-fo button.on,.mx-ad2 button.on{background:rgba(127,127,140,.18);color:var(--text);box-shadow:0 0 0 1px var(--rim) inset}
.mx-fo button span,.mx-ad2 button span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mx-fo em,.mx-ad2 em,#navMail em{font:600 10px var(--mono);font-style:normal;padding:1px 7px;border-radius:99px;background:var(--lumen);color:var(--void)}
#navMail em{font-size:9px;margin-left:6px;padding:1px 6px}
.mx-sh{font:500 10px var(--mono);letter-spacing:.14em;text-transform:uppercase;color:var(--text-3);margin:18px 6px 6px}
.mx-ad2{display:flex;flex-direction:column;gap:2px}.mx-ad2 button{font:500 12px var(--mono);padding:7px 11px}
.mx-ad2 .mx-mg{border:1px dashed var(--rim);margin-top:6px;justify-content:center}
.mx-l{padding:0;overflow:hidden}
.mx-q2{display:flex;align-items:center;gap:9px;margin:12px 12px 8px;padding:0 14px;border:1px solid var(--rim);border-radius:999px;color:var(--text-3)}
.mx-q2 input{flex:1;min-width:0;background:none!important;border:0!important;box-shadow:none!important;outline:0;padding:10px 0;font-size:13.5px;color:var(--text)}
.mx-tr{display:flex;align-items:center;gap:8px;padding:2px 14px 10px;border-bottom:1px solid var(--rim);min-height:42px}
.mx-fb{display:flex;gap:5px;flex:1;flex-wrap:wrap}
.mx-fb button{background:none;border:1px solid transparent;color:var(--text-3);padding:4px 11px;border-radius:99px;font-size:12px;cursor:pointer}
.mx-fb button:hover{color:var(--text)}.mx-fb button.on{background:rgba(127,127,140,.16);color:var(--text);border-color:var(--rim)}
.mx-rf{background:none;border:0;color:var(--text-3);cursor:pointer;padding:6px;border-radius:10px;display:grid;place-items:center}.mx-rf:hover{color:var(--text);background:rgba(127,127,140,.12)}
.mx-spin svg{animation:mxs .8s linear infinite}@keyframes mxs{to{transform:rotate(360deg)}}
.mx-sel2{font-size:13px;flex:1}.mx-ba{display:flex;gap:5px;flex-wrap:wrap}.mx-ba .btn{padding:5px 10px;font-size:12px}
.mx-ck{flex:none;width:18px;height:18px;border-radius:6px;border:1.5px solid var(--rim-hi);display:grid;place-items:center;cursor:pointer;color:transparent;transition:.15s}
.mx-ck svg{width:12px;height:12px;stroke-width:2.6}.mx-ck:hover{border-color:var(--text-2)}.mx-ck.on{background:var(--lumen);border-color:var(--lumen);color:var(--void)}
.mx-ls{padding:6px;max-height:calc(100vh - 330px);min-height:300px;overflow:auto}
.mx-gh{font:500 10px var(--mono);letter-spacing:.14em;text-transform:uppercase;color:var(--text-3);padding:12px 10px 4px}
.mx-i{display:flex;align-items:flex-start;gap:10px;padding:11px 8px 11px 10px;border-radius:14px;cursor:pointer;position:relative;transition:background .2s var(--ease)}
.mx-i .mx-ck{margin-top:11px}
.mx-i:hover{background:rgba(127,127,140,.08)}.mx-i.on{background:rgba(127,127,140,.16);box-shadow:0 0 0 1px var(--rim) inset}
.mx-av{flex:none;width:38px;height:38px;border-radius:50%;border:1px solid var(--rim-hi);display:grid;place-items:center;font:600 12.5px var(--sans);color:#fff}
.mx-m{min-width:0;flex:1}.mx-t{display:flex;justify-content:space-between;gap:8px}
.mx-t b{font-weight:500;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--text-2)}.mx-t span{font:400 11px var(--mono);color:var(--text-3);flex:none}
.mx-s,.mx-p{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.mx-s{font-size:13.5px;color:var(--text-2)}.mx-p{font-size:12.5px;color:var(--text-3)}
.mx-i.un .mx-t b,.mx-i.un .mx-s{color:var(--text);font-weight:650}
.mx-i.un::before{content:"";position:absolute;left:-1px;top:50%;margin-top:-3px;width:6px;height:6px;border-radius:50%;background:var(--lumen);box-shadow:0 0 10px var(--lumen)}
.mx-sb{background:none;border:0;color:var(--text-3);cursor:pointer;padding:4px;margin-top:6px;opacity:.55;transition:.15s}.mx-sb:hover{opacity:1;color:#ffd98a}.mx-sb.on{opacity:1;color:#ffd98a}.mx-sb.on svg{fill:#ffd98a}
.mx-pc{font-style:normal;margin-left:6px;font-size:11px;color:var(--text-3);display:inline-flex;align-items:center;gap:2px}.mx-pc svg{width:12px;height:12px}
.mx-ad{display:inline-block;font:500 10px var(--mono);letter-spacing:.04em;padding:1px 7px;border-radius:99px;border:1px solid var(--rim);color:var(--text-3);margin-left:6px;vertical-align:2px}
.mx-r{min-width:0}
.mx-rd{padding:0;min-height:320px;overflow:hidden}
.mx-rt{display:flex;gap:6px;flex-wrap:wrap;align-items:center;padding:12px 16px;border-bottom:1px solid var(--rim);background:rgba(127,127,140,.04)}
.mx-rt .btn{padding:7px 12px;font-size:12.5px;gap:7px}.mx-rt .sp{flex:1}
.mx-rt .btn.ic{padding:7px 9px}
.mx-rb{padding:24px 26px 26px}
.mx-rb h2{font-size:23px;line-height:1.25;word-break:break-word;margin:0}
.mx-tags{display:flex;gap:6px;flex-wrap:wrap;margin:12px 0 0}
.mx-tg{display:inline-flex;align-items:center;gap:5px;font:500 11px var(--mono);letter-spacing:.03em;padding:3px 10px;border-radius:99px;border:1px solid var(--rim);color:var(--text-2)}
.mx-tg svg{width:12px;height:12px}.mx-tg.ok{color:#7ee2a8;border-color:rgba(126,226,168,.4);background:rgba(126,226,168,.08)}.mx-tg.wn{color:#ffd98a;border-color:rgba(255,217,138,.4);background:rgba(255,217,138,.07)}
.mx-meta{display:flex;gap:13px;align-items:flex-start;margin:18px 0 16px;padding:16px 0;border-top:1px solid var(--rim);border-bottom:1px solid var(--rim)}
.mx-meta .mx-av{width:44px;height:44px;font-size:14px}.mx-mi{min-width:0;flex:1}
.mx-mi b{font-weight:600;font-size:15px}.mx-mi .ad{font:400 12.5px var(--mono);color:var(--text-3);margin-left:8px;word-break:break-all}
.mx-to{font-size:12.5px;color:var(--text-3);margin-top:3px;word-break:break-all}.mx-to button{background:none;border:0;color:var(--text-2);cursor:pointer;font-size:12px;text-decoration:underline;text-underline-offset:3px;padding:0 0 0 6px}
.mx-dt{font:400 12px var(--mono);color:var(--text-3);text-align:right;flex:none;max-width:170px}
.mx-sec{display:flex;gap:13px;align-items:flex-start;padding:13px 15px;border-radius:16px;border:1px solid var(--rim);margin-bottom:18px;font-size:13.5px;line-height:1.55;color:var(--text-2)}
.mx-sec svg{width:22px;height:22px;margin-top:1px}.mx-sec b{display:block;color:var(--text);font-weight:600;margin-bottom:1px}
.mx-sec.ok{border-color:rgba(126,226,168,.35);background:rgba(126,226,168,.06)}.mx-sec.ok svg{color:#7ee2a8}
.mx-sec.wn{border-color:rgba(255,217,138,.4);background:rgba(255,217,138,.06)}.mx-sec.wn svg{color:#ffd98a}
.mx-body{white-space:pre-wrap;word-break:break-word;line-height:1.7;font-size:15px;color:var(--text)}.mx-body a{color:var(--text);text-decoration:underline;text-underline-offset:3px}
.mx-body blockquote{margin:10px 0;padding:2px 0 2px 14px;border-left:3px solid var(--rim-hi);color:var(--text-3)}
.mx-note{padding:14px 16px;border:1px dashed rgba(255,217,138,.45);border-radius:14px;color:#ffd98a;font-size:13.5px;margin:6px 0}.mx-note .btn{margin-top:10px}
.mx-att{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:10px;margin-top:22px}
.mx-atc{display:flex;align-items:center;gap:12px;padding:10px;border:1px solid var(--rim);border-radius:16px;background:rgba(127,127,140,.05)}
.mx-fi{flex:none;width:48px;height:48px;border-radius:12px;border:1px solid var(--rim-hi);display:grid;place-items:center;font:600 10.5px var(--mono);letter-spacing:.04em;color:var(--text-2);background:linear-gradient(145deg,rgba(127,127,140,.25),rgba(127,127,140,.05))}
.mx-th{flex:none;width:48px;height:48px;border-radius:12px;object-fit:cover;cursor:zoom-in;border:1px solid var(--rim-hi)}
.mx-an{min-width:0;flex:1}.mx-an b{display:block;font-weight:550;font-size:13.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.mx-an span{font-size:12px;color:var(--text-3)}
.mx-dh{display:flex;align-items:center;justify-content:space-between;margin-top:26px;font:500 10.5px var(--mono);letter-spacing:.14em;text-transform:uppercase;color:var(--text-3)}
.mx-dh button{background:none;border:1px solid var(--rim);color:var(--text-2);border-radius:99px;padding:4px 12px;cursor:pointer;font:500 11px var(--mono)}
.mx-dc{margin-top:10px;border:1px solid var(--rim);border-radius:18px;overflow:hidden;background:rgba(127,127,140,.04)}
.mx-cert{display:flex;gap:14px;align-items:center;padding:16px 18px;border-bottom:1px solid var(--rim);background:linear-gradient(135deg,rgba(127,127,140,.14),rgba(127,127,140,.03))}
.mx-seal{flex:none;width:50px;height:50px;border-radius:50%;display:grid;place-items:center;border:1.5px solid var(--rim-hi);box-shadow:0 0 0 5px rgba(127,127,140,.08)}.mx-seal svg{width:24px;height:24px}
.mx-seal.ok{color:#7ee2a8;border-color:rgba(126,226,168,.55)}.mx-seal.wn{color:#ffd98a;border-color:rgba(255,217,138,.55)}
.mx-cert b{display:block;font-size:15px}.mx-cert span{font-size:12.5px;color:var(--text-3)}
.mx-tl{list-style:none;margin:0;padding:16px 18px 6px}
.mx-tl li{display:flex;gap:13px;position:relative;padding-bottom:16px}
.mx-tl li:not(:last-child)::after{content:"";position:absolute;left:12px;top:26px;bottom:2px;width:1px;background:var(--rim-hi)}
.mx-tl i{flex:none;width:25px;height:25px;border-radius:50%;border:1px solid var(--rim-hi);display:grid;place-items:center;font:600 11px var(--mono);font-style:normal;background:var(--void);color:var(--text-2)}
.mx-tl li.d i{background:var(--lumen);color:var(--void);border-color:var(--lumen)}.mx-tl i svg{width:13px;height:13px;stroke-width:2.4}
.mx-tl div{min-width:0;flex:1}.mx-tl b{display:block;font-size:13.5px;font-weight:600}.mx-tl span{font-size:12.5px;color:var(--text-3);line-height:1.5;display:block}.mx-tl time{font:400 11px var(--mono);color:var(--text-3);flex:none}
.mx-rr{display:flex;justify-content:space-between;gap:10px;align-items:center;padding:4px 0;font-size:12.5px;color:var(--text-2)}.mx-rr em{font:500 10.5px var(--mono);font-style:normal;color:#ffd98a;flex:none}.mx-rr em.y{color:#7ee2a8}.mx-rr span{word-break:break-all}
.mx-kv{display:grid;grid-template-columns:150px 1fr;border-top:1px solid var(--rim);font-size:13px}
.mx-kv>div{padding:10px 18px;border-bottom:1px solid var(--rim);min-width:0;word-break:break-word}.mx-kv>div:nth-child(odd){color:var(--text-3);font:500 11px var(--mono);letter-spacing:.06em;text-transform:uppercase;padding-top:12px}
.mx-kv>div:nth-last-child(-n+2){border-bottom:0}
.mx-act{display:flex;gap:8px;flex-wrap:wrap;margin-top:18px}
.mx-back{display:none}.mx-empty{display:grid;place-items:center;text-align:center;color:var(--text-3);min-height:340px;padding:30px}.mx-empty svg{width:52px;height:52px;margin-bottom:12px;opacity:.45}
.empty.mxe{padding:44px 16px;text-align:center;color:var(--text-3);font-size:13.5px}.mxe svg{display:block;margin:0 auto 10px;width:34px;height:34px;opacity:.45}
.mx-claim{display:flex;align-items:center;gap:8px}.mx-claim span{font:500 13px var(--mono);color:var(--text-2);white-space:nowrap}
.mx-hd{display:flex;gap:12px;align-items:flex-end;justify-content:space-between}.mx-hc{display:none}
.modal .card.mx-comp{max-width:700px;max-height:94vh;overflow:auto}
.mx-ch{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;margin-bottom:10px}.mx-ch h2{margin:4px 0 0}
.mx-x{background:none;border:1px solid var(--rim);color:var(--text-2);width:32px;height:32px;border-radius:50%;cursor:pointer;font-size:18px;line-height:1}.mx-x:hover{color:var(--text);border-color:var(--rim-hi)}
.mx-row{display:flex;align-items:center;gap:12px;border-bottom:1px solid var(--rim);min-height:46px;padding:4px 0}
.mx-lb2{width:62px;flex:none;font:500 10.5px var(--mono);color:var(--text-3);text-transform:uppercase;letter-spacing:.1em}
.mx-row>input,.mx-rc input{flex:1;min-width:120px;background:none!important;border:0!important;box-shadow:none!important;outline:0;padding:8px 0!important;font:inherit;font-size:14.5px;color:var(--text)}
.mx-row select.mx-sel{border:0;background:none;padding:8px 0;font-size:14px}
.mx-fx{font:500 13px var(--mono);color:var(--text-2)}
.mx-rc{flex:1;display:flex;flex-wrap:wrap;gap:6px;align-items:center}
.mx-rcp{display:inline-flex;align-items:center;gap:6px;padding:3px 4px 3px 11px;border:1px solid var(--rim-hi);border-radius:99px;font-size:12.5px;color:var(--text);background:rgba(127,127,140,.1)}
.mx-rcp.int{border-color:rgba(126,226,168,.5)}.mx-rcp.bad{border-color:var(--danger);color:var(--danger)}
.mx-rcp button{background:none;border:0;color:var(--text-3);cursor:pointer;font-size:15px;line-height:1;padding:0 5px}
textarea.mx-ta{width:100%;min-height:250px;resize:vertical;background:transparent;border:0;border-bottom:1px solid var(--rim);padding:16px 2px;outline:0;font:inherit;font-size:15px;color:inherit;line-height:1.65}
select.mx-sel{width:100%;background:color-mix(in srgb,var(--void) 55%,transparent);border:1px solid var(--rim);border-radius:13px;padding:13px 15px;font:inherit;color:inherit;outline:0}
.mx-fl{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}.mx-fc{display:inline-flex;align-items:center;gap:8px;padding:6px 8px 6px 12px;border:1px solid var(--rim);border-radius:999px;font-size:12.5px;color:var(--text-2)}
.mx-fc button{background:none;border:0;color:var(--text-3);cursor:pointer;font-size:15px;line-height:1;padding:0 4px}
.mx-cf{display:flex;gap:8px;justify-content:flex-end;margin-top:16px;flex-wrap:wrap;align-items:center}.mx-cf .sp1{margin-right:auto}
.mx-cf .btn,.mx-ch .btn{padding:9px 15px;font-size:13px;gap:7px}.mx-st2{font:400 11.5px var(--mono);color:var(--text-3);margin-right:auto}
.mx-drop{outline:2px dashed var(--rim-hi);outline-offset:-8px}
.mx-ok{text-align:center;padding:10px 4px}.mx-ring{width:64px;height:64px;margin:6px auto 14px;border-radius:50%;display:grid;place-items:center;color:#7ee2a8;border:2px solid rgba(126,226,168,.6);box-shadow:0 0 0 8px rgba(126,226,168,.1);animation:mxp .5s var(--ease)}.mx-ring svg{width:30px;height:30px;stroke-width:2.4}
@keyframes mxp{from{transform:scale(.5);opacity:0}to{transform:scale(1);opacity:1}}
.mx-rl{list-style:none;margin:16px 0;padding:6px 14px;border:1px solid var(--rim);border-radius:14px;text-align:left}
.mx-mr{display:flex;gap:10px;align-items:flex-end;padding:12px 0;border-bottom:1px solid var(--rim);flex-wrap:wrap}.mx-mr input{margin-top:8px;padding:9px 12px;font-size:13.5px}
.mx-rpw{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:8px}.mx-rpw select{width:auto;padding:8px 12px;font-size:13px}
.mx-pol{font:500 10.5px var(--mono);letter-spacing:.04em;margin-left:6px}.mx-pol.y{color:var(--ok)}.mx-pol.n{color:var(--danger)}
.mx-lb{max-width:min(92vw,900px);max-height:88vh;display:block;border-radius:16px}
pre.mx-src{max-height:60vh;overflow:auto;background:color-mix(in srgb,var(--void) 60%,transparent);border:1px solid var(--rim);border-radius:13px;padding:14px;font:12px/1.6 var(--mono);white-space:pre-wrap;word-break:break-all;color:var(--text-2)}
.mx-app{transition:grid-template-columns .3s var(--ease)}
.mx-app.rail{grid-template-columns:62px minmax(260px,330px) 1fr}
.mx-app.lc{grid-template-columns:215px 1fr}.mx-app.rail.lc{grid-template-columns:62px 1fr}
.mx-app.lc .mx-l{display:none}
.mx-app.rail .mx-side{padding:10px 8px}.mx-app.rail .mx-side .btn.primary{padding:12px 0}.mx-app.rail .mx-side .btn.primary .tx{display:none}
.mx-app.rail .mx-fo button{justify-content:center;padding:11px 0;position:relative}.mx-app.rail .mx-fo button span{display:none}
.mx-app.rail .mx-fo em{position:absolute;top:1px;right:3px;font-size:8px;padding:0 5px}
.mx-app.rail .mx-sh,.mx-app.rail .mx-ad2{display:none}.mx-app.rail .mx-sw{justify-content:center}
.mx-sw{display:flex;justify-content:flex-end;margin:-2px 0 8px}
.mx-sw button{background:none;border:1px solid var(--rim);color:var(--text-3);width:28px;height:28px;border-radius:9px;cursor:pointer;display:grid;place-items:center}.mx-sw button:hover{color:var(--text);border-color:var(--rim-hi)}
.mx-r{container-type:inline-size}
.mx-acc{display:grid;grid-template-rows:0fr;transition:grid-template-rows .35s var(--ease)}.mx-acc.open{grid-template-rows:1fr}.mx-acc>div{overflow:hidden;min-height:0}
.mx-dh{cursor:pointer;padding:12px 0 0}
.mx-mi .ad{display:block;margin:2px 0 0}
.mx-fr{display:block;width:100%;border:1px solid var(--rim);border-radius:14px;background:#fff;min-height:40px;overflow:hidden}
.mx-inl{display:block;max-width:100%;max-height:220px;margin:10px 0;border-radius:12px;border:1px solid var(--rim)}
.mx-more{margin-top:12px}
.mx-body a{word-break:break-all}
button.mx-tg{background:none;cursor:pointer}button.mx-tg:hover{color:var(--text);border-color:var(--rim-hi)}
.mx-kv{grid-template-columns:minmax(90px,130px) 1fr}.mx-kv>div{padding:9px 14px}
.mx-mail{background:#fff;color:#111;border-radius:14px;padding:34px 22px 28px;text-align:center;font:14.5px/1.65 -apple-system,BlinkMacSystemFont,"Segoe UI",Inter,Arial,sans-serif;overflow:hidden}
.mx-mail h3{font-size:21px;line-height:1.3;margin:20px 0 6px;color:#111;font-weight:700}
.mx-mail p{margin:8px auto;max-width:440px;color:#4a4f5a}
.mx-mail a{color:#2b6cb0;text-decoration:underline;text-underline-offset:2px;word-break:break-word}
.mx-ci{margin:4px 0 26px}.mx-ci img{max-width:100%;max-height:64px;border:0!important;border-radius:0!important;margin:0 auto!important;display:inline-block!important}
.mx-cb{margin:24px 0 30px}.mx-mail a.mx-btn{display:inline-block;background:#111;color:#fff;text-decoration:none;padding:13px 32px;border-radius:11px;font-weight:600;font-size:15px}
.mx-ft{max-width:520px;margin:36px auto 0;padding-top:16px;border-top:1px solid #e3e5ea;text-align:left;font-size:12px;color:#808692}
.mx-ft p{margin:4px 0;max-width:none;color:#808692}.mx-ft .mx-ci{margin:4px 0;display:inline}.mx-ft .mx-ci img{max-height:16px;margin:0 8px 0 0!important}
.mx-rt{gap:4px}.mx-rt .btn.ic{padding:7px 8px}
.mx-sec{padding:9px 12px;gap:10px;font-size:12.5px;line-height:1.45;margin-bottom:12px;border-radius:13px}.mx-sec svg{width:18px;height:18px}
.mx-rb{padding:18px 20px 20px}.mx-meta{margin:12px 0;padding:12px 0}.mx-tags{margin-top:8px}.mx-rb h2{font-size:21px}
.mx-mail{padding:20px 16px 18px}.mx-mail h3{margin:12px 0 4px;font-size:19px}.mx-ci{margin:2px 0 14px}.mx-cb{margin:16px 0 18px}.mx-ft{margin-top:22px}
.mx-img{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:8px 12px;border:1px solid var(--rim);border-radius:13px;margin-bottom:12px;font-size:12.5px;color:var(--text-2)}.mx-img span{flex:1;min-width:150px}
.mx-chips{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 12px}
.mx-tpl{margin-top:10px;padding:12px;border:1px solid var(--rim);border-radius:14px;background:rgba(127,127,140,.05)}.mx-tpl[hidden]{display:none}
.mx-tph{display:flex;justify-content:space-between;font-size:12.5px;margin-bottom:8px}.mx-tph span{color:var(--text-3);font:400 11px var(--mono)}
.mx-tpc,.mx-tpa{display:flex;gap:6px;flex-wrap:wrap}.mx-tpa{margin-top:10px}
@container (max-width:560px){.mx-rb{padding:16px}.mx-dt{display:none}.mx-kv{grid-template-columns:1fr}.mx-kv>div:nth-child(odd){border-bottom:0;padding-bottom:0}.mx-kv>div:nth-last-child(2){border-bottom:0}.mx-rt .btn span{display:none}.mx-rb h2{font-size:20px}}
@media(max-width:1000px){.mx-app,.mx-app.rail,.mx-app.lc,.mx-app.rail.lc{grid-template-columns:1fr}.mx-app.lc .mx-l{display:block}.mx-sw{display:none}.mx-app.rail .mx-fo button span{display:inline}.mx-app.rail .mx-fo button{justify-content:flex-start;padding:9px 11px}.mx-app.rail .mx-fo em{position:static;font-size:10px;padding:1px 7px}.mx-side{position:static}.mx-fo{flex-direction:row;overflow-x:auto}.mx-fo button{width:auto;white-space:nowrap}.mx-side .btn.primary,.mx-sh,.mx-ad2{display:none}.mx-hc{display:inline-flex}.mx-app.open .mx-l,.mx-app.open .mx-side,.mx-app:not(.open) .mx-r{display:none}.mx-back{display:inline-flex}.mx-ls{max-height:none}.mx-rb{padding:20px}.mx-kv{grid-template-columns:110px 1fr}.mx-rt .btn span{display:none}.mx-dt{display:none}}
/* full-width layout: use all the space left and right */
main:has(.mx-app){width:calc(100% - 32px)!important;max-width:none!important}
.mx-app{grid-template-columns:230px minmax(340px,460px) minmax(0,1fr)}
.mx-app.rail{grid-template-columns:62px minmax(320px,440px) minmax(0,1fr)}
.mx-app.lc{grid-template-columns:230px minmax(0,1fr)}.mx-app.rail.lc{grid-template-columns:62px minmax(0,1fr)}
@media(min-width:1700px){.mx-app{grid-template-columns:250px minmax(400px,520px) minmax(0,1fr)}}
@media(max-width:1000px){main:has(.mx-app){width:calc(100% - 20px)!important}.mx-app,.mx-app.rail,.mx-app.lc,.mx-app.rail.lc{grid-template-columns:1fr}}
/* live + extras */
.mx-lvw{display:flex;gap:8px;margin-top:10px;flex-wrap:wrap}
.mx-lv{display:inline-flex;align-items:center;gap:7px;height:26px;padding:0 11px;border-radius:999px;border:1px solid var(--rim);background:transparent;color:var(--text-2);font:500 11.5px var(--sans);cursor:pointer}
.mx-lv i{width:7px;height:7px;border-radius:50%;background:var(--ok);box-shadow:0 0 8px var(--ok);animation:mxlv 2s ease-in-out infinite}.mx-lv.off i{background:#ffd98a;box-shadow:none;animation:none}
@keyframes mxlv{50%{opacity:.35}}
.mx-l{position:relative}
.mx-newp{position:absolute;z-index:5;top:112px;left:50%;transform:translateX(-50%);padding:7px 16px;border-radius:999px;border:0;background:var(--text);color:var(--void);font:600 12.5px var(--sans);cursor:pointer;box-shadow:0 10px 26px -8px rgba(0,0,0,.6);animation:rise .3s var(--ease) both}
.mx-i.nw{animation:mxnw 2.4s var(--ease)}
@keyframes mxnw{0%{background:color-mix(in srgb,var(--ok) 28%,transparent);transform:translateY(-10px);opacity:0}15%{transform:none;opacity:1}100%{background:transparent}}
.mx-sz{display:flex;flex-direction:column;gap:8px;margin:16px 0}.mx-sz button{display:flex;justify-content:space-between;padding:13px 16px;border-radius:13px;border:1px solid var(--rim);background:var(--surface-2);color:var(--text);cursor:pointer;font:500 14px var(--sans)}.mx-sz button span{color:var(--text-3);font-size:12.5px}
.mx-sc{display:grid;grid-template-columns:auto 1fr;gap:8px 18px;margin:14px 0;font-size:14px}.mx-sc kbd{font:500 12px var(--mono);padding:2px 8px;border-radius:7px;border:1px solid var(--rim-hi);text-align:center}
`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);

const S=d=>'<svg class="mxi" viewBox="0 0 24 24">'+d+'</svg>';
const I={pen:S('<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>'),mail:S('<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3.5 7l8.5 6 8.5-6"/>'),
 star:S('<path d="M12 3.5l2.7 5.6 6.1.8-4.5 4.3 1.1 6.1L12 17.3l-5.4 3 1.1-6.1L3.2 9.9l6.1-.8z"/>'),
 trash:S('<path d="M4 7h16M9 7V4h6v3M6.5 7l1 13h9l1-13"/>'),back:S('<path d="M15 5l-7 7 7 7"/>'),reply:S('<path d="M10 8L4 13l6 5M4 13h10a6 6 0 016 6"/>'),
 fwd:S('<path d="M14 8l6 5-6 5M20 13H10a6 6 0 00-6 6"/>'),undo:S('<path d="M9 8L4 13l5 5M4 13h11a5 5 0 010 10"/>'),
 clip:S('<path d="M20 11.5l-8.2 8.2a5 5 0 01-7-7L13.5 4a3.3 3.3 0 014.7 4.7L9.6 17.3a1.7 1.7 0 01-2.4-2.4L15 7"/>'),
 inbox:S('<path d="M3 13l3-8h12l3 8v6H3z"/><path d="M3 13h5l1 3h6l1-3h5"/>'),send:S('<path d="M21 3L10 14M21 3l-7 18-4-7-7-4z"/>'),file:S('<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 13h6M9 17h4"/>'),
 check:S('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),refresh:S('<path d="M20 11a8 8 0 10-2.3 5.7M20 4v7h-7"/>'),search:S('<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>'),
 shield:S('<path d="M12 3l8 3v6c0 4.5-3.3 8-8 9-4.7-1-8-4.5-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>'),warn:S('<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18v.5"/>'),
 print:S('<path d="M7 9V3h10v6M7 17H4v-7h16v7h-3"/><rect x="7" y="14" width="10" height="7"/>'),down:S('<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>'),code:S('<path d="M8 8l-5 4 5 4M16 8l5 4-5 4M14 5l-4 14"/>'),
 exp:S('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'),cmp:S('<path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/>'),pan:S('<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M9 4v16"/>'),
 up:S('<path d="M6 14l6-6 6 6"/>'),dn:S('<path d="M6 10l6 6 6-6"/>'),sig:S('<path d="M3 17c3-7 5-9 6-9s0 6 2 6 3-4 4-4 1 3 3 3 3-1 3-1"/>')};
const BOXES=[['in','Inbox','inbox'],['star','Starred','star'],['out','Sent','send'],['draft','Drafts','file'],['trash','Trash','trash']];
const MS={ready:false,locked:false,err:'',handle:'',address:'',domain:'mail.asax.co.ke',admin:false,max:1,boxes:[],by:{},unread:0,counts:{},box:'in',addr:'',items:[],bl:false,hl:0,sel:null,cur:null,q:'',blobs:{},th:{},chk:{},f:'all',det:false,spin:false,fullb:{},mode:'html',railU:undefined,lc:false,fh:{},imgOk:{}};

const allowed=()=>{try{return !!(ME&&TOKEN&&finLinked()&&payOn())}catch(e){return false}};
const ini2=s=>{const t=(s||'?').replace(/[<>"]/g,'').split(/[\s@.]+/).filter(Boolean);return ((t[0]||'?')[0]+(t[1]?t[1][0]:'')).toUpperCase()};
const peer=s=>{const m=/^(.*?)\s*<([^>]+)>\s*$/.exec(s||'');return m?{name:m[1].replace(/^"|"$/g,'').trim(),addr:m[2]}:{name:'',addr:(s||'').trim()}};
const tm=t=>{const d=new Date(t),n=new Date();return d.toDateString()===n.toDateString()?d.toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}):d.toLocaleDateString(undefined,{day:'numeric',month:'short'})};
const who=i=>{if(i.box==='out'||i.box==='draft')return 'To: '+(i.peer||'(no recipient)');const p=peer(i.peer);return p.name||p.addr||'Unknown'};
const qFn=q=>{const T=String(q||'').toLowerCase().split(/\s+/).filter(Boolean);if(!T.length)return null;
 return i=>T.every(t=>{const m=/^(from|to|subject|has|is):(.*)$/.exec(t);
  if(!m)return ((i.peer||'')+' '+i.subject+' '+(i.preview||'')+' '+(i.addr||'')).toLowerCase().includes(t);
  const v=m[2];if(!v)return true;
  if(m[1]==='from')return i.box==='in'&&(i.peer||'').toLowerCase().includes(v);
  if(m[1]==='to')return i.box!=='in'?(i.peer||'').toLowerCase().includes(v):((i.addr||'')+'@'+MS.domain).toLowerCase().includes(v);
  if(m[1]==='subject')return (i.subject||'').toLowerCase().includes(v);
  if(m[1]==='has')return /^(file|attach|att)/.test(v)?!!i.na:true;
  return v==='unread'?(!i.read&&i.box==='in'):v==='read'?!!i.read:/^star/.test(v)?!!i.star:true})};
const snzMap=()=>LSget('asaxMailSnz',{});const vis=()=>{const qf=qFn(MS.q),sn=snzMap(),now=Date.now();return MS.items.filter(i=>(MS.f==='snz'?sn[i.id]>now:!(MS.box==='in'&&sn[i.id]>now))&&(!qf||qf(i))&&(MS.f==='all'||MS.f==='snz'||(MS.f==='unread'&&!i.read&&i.box==='in')||(MS.f==='star'&&i.star)||(MS.f==='att'&&i.na)))};
const cnt=b=>b==='in'?MS.unread:(MS.counts[b]||0);
const fmt=n=>!n?'':n<1024?n+' B':n<1048576?Math.round(n/1024)+' KB':(n/1048576).toFixed(1)+' MB';
const ext=n=>((/\.([a-z0-9]{1,5})$/i.exec(n||'')||[])[1]||'FILE').toUpperCase();
const isImg=t=>/^image\/(png|jpe?g|gif|webp)$/i.test(t||'');
const link=s=>esc(s).replace(/(https?:\/\/[^\s<]+[^\s<.,;:!?)\]'"])/g,'<a href="$1" target="_blank" rel="noopener noreferrer">$1</a>');
const hue=s=>{let h=0;String(s||'').split('').forEach(c=>{h=(h*31+c.charCodeAt(0))%360});return h};
const av=(s,sz)=>`<div class="mx-av" style="${sz?'width:'+sz+'px;height:'+sz+'px;':''}background:linear-gradient(145deg,hsl(${hue(s)} 38% 38%),hsl(${hue(s)} 38% 20%))">${esc(ini2(s))}</div>`;
const isInt=a=>{const m=/@([^@\s>]+)>?\s*$/.exec(a||'');return !!m&&m[1].toLowerCase()===String(MS.domain).toLowerCase()};
const okAddr=s=>/^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]{2,}$/.test(s);
const grp=t=>{const d=new Date(t),n=new Date(),a=new Date(n.getFullYear(),n.getMonth(),n.getDate()).getTime(),b=new Date(d.getFullYear(),d.getMonth(),d.getDate()).getTime(),x=Math.round((a-b)/864e5);return x<=0?'Today':x===1?'Yesterday':x<7?'This week':x<31?'This month':'Older'};
function replyInfo(c){
  if(c&&c.nr)return{ok:false,why:"This address doesn't accept replies"};
  return{ok:true,addr:c&&c.addr};
}
const lbl=u=>{try{const x=new URL(u);return x.hostname.replace(/^www\./,'')+(x.pathname.length>1||x.search?'/…':'')}catch(e){return u.slice(0,40)+'…'}};
function linkc(s){return esc(s).replace(/(https?:\/\/[^\s<]+[^\s<.,;:!?)\]'"])/g,(m,u)=>{const raw=u.replace(/&amp;/g,'&');
 if(/\.(png|jpe?g|gif|webp)(\?|$)/i.test(raw))return `<img class="mx-inl" src="${u}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.style.display='none'">`;
 return `<a href="${u}" title="${u}" target="_blank" rel="noopener noreferrer">${esc(lbl(raw))}</a>`})}
function safeHtml(h,img){h=String(h||'').replace(/<(script|iframe|object|form)[\s\S]*?<\/\1>/gi,'').replace(/<(embed|link|meta|base)\b[^>]*>/gi,'').replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi,'').replace(/(href|src)\s*=\s*(["'])\s*javascript:[^"']*\2/gi,'$1=$2#$2');
 return '<!doctype html><html><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; img-src '+(img?'https: ':'')+'data:; style-src \'unsafe-inline\' https:; font-src https: data:"><base target="_blank"><style>html{overflow:hidden}body{margin:0;padding:12px;font:14px/1.5 Arial,sans-serif;color:#111;background:#fff;overflow-wrap:anywhere}img{max-width:100%;height:auto}table{max-width:100%}</style></head><body>'+h+'</body></html>'}
function mxFit(f){try{const d=f.contentDocument,b=d&&d.body;if(!b)return;const w=f.clientWidth;
 b.style.zoom='';f.style.minHeight='0';f.style.height='1px';const sw=d.documentElement.scrollWidth;if(w&&sw>w+2)b.style.zoom=(w/sw).toFixed(3);
 const h=Math.ceil(d.documentElement.scrollHeight)+2;f.style.height=h+'px';f._bh=b.offsetHeight;f._w=w;if(f.dataset.id)MS.fh[f.dataset.id]=h;
 if(!f._fit){f._fit=1;d.querySelectorAll('img').forEach(i=>{if(!i.complete)i.addEventListener('load',()=>mxFit(f))});
  if(window.ResizeObserver)new ResizeObserver(()=>{clearTimeout(f._t);f._t=setTimeout(()=>{if(f._bh!==b.offsetHeight||f._w!==f.clientWidth)mxFit(f)},80)}).observe(b);
  setTimeout(()=>mxFit(f),400);setTimeout(()=>mxFit(f),1500)}}catch(e){}}
const hasDesign=c=>!!c.html||(c.box==='in'&&!isInt(peer(c.peer).addr)&&/https?:\/\//.test(c.body||''));
/* designed view for text-only mail: logo/images inline, "label + link" lines become buttons, footer set apart (the sender's full HTML design needs the backend HTML patch) */
function smartMail(txt){
 const t=String(txt||'').replace(/\[(https?:\/\/[^\]\s]+)\]/g,' $1 ');if(!/https?:\/\//.test(t))return null;
 const imgU=u=>/\.(png|jpe?g|gif|webp)(\?|$)/i.test(u),foot=s=>/\b(PBC|Inc\.?|LLC|Ltd|GmbH)\b|©|unsubscribe|^\d{2,5}\s.+\b(St|Street|Ave|Avenue|Road|Rd)\b/i.test(s);
 const A=(u,x)=>`<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(x||lbl(u))}</a>`;
 let h='',para=[],btn=false,ft=false;
 const flush=()=>{if(!para.length)return;let p=para;para=[];if(p.length>1&&p[0].p.length<50&&!/[.:,;!?]$/.test(p[0].p)&&!ft){h+='<h3>'+esc(p[0].p)+'</h3>';p=p.slice(1)}h+='<p>'+p.map(x=>x.h).join('<br>')+'</p>'};
 t.split('\n').map(s=>s.trim()).forEach(s=>{
  if(!s){flush();return}
  if(!ft&&foot(s)){flush();ft=true;h+='<div class="mx-ft">'}
  const m=/^(.*?)\s*(https?:\/\/\S+?)[.,;)]*$/.exec(s);
  if(!m){para.push({p:s,h:linkc(s)});return}
  const u=m[2],lab=m[1].trim();
  if(imgU(u)){flush();h+=`<div class="mx-ci"><img src="${esc(u)}" alt="${esc(lab)}" loading="lazy" referrerpolicy="no-referrer" onerror="this.style.display='none'"></div>`;return}
  if(lab){para.push({p:s,h:esc(lab)+' '+A(u)});return}
  const prev=para.length?para[para.length-1]:null;
  if(!prev){para.push({p:u,h:A(u)});return}
  if(!btn&&!ft&&prev.p.length<40&&para.length<=2){para.pop();flush();h+=`<div class="mx-cb"><a class="mx-btn" href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(prev.p)}</a></div>`;btn=true;return}
  const pl=prev.p.match(/^[·•|\s-]*/)[0],rest=prev.p.slice(pl.length),ix=Math.max(rest.lastIndexOf('? '),rest.lastIndexOf('. '),rest.lastIndexOf(': '),rest.lastIndexOf('! ')),pre=pl+(ix>=0?rest.slice(0,ix+2):''),lk=prev.p.slice(pre.length);
  para.pop();para.push({p:prev.p,h:esc(pre)+A(u,lk.length<=40?lk:'')})});
 flush();if(ft)h+='</div>';return h?`<div class="mx-mail">${h}</div>`:null}
function bodyHtml(c){
 if(c.html&&MS.mode==='html')return `<iframe class="mx-fr" scrolling="no" data-id="${esc(c.id)}" style="height:${MS.fh[c.id]||120}px" sandbox="allow-same-origin allow-popups allow-popups-to-escape-sandbox" srcdoc="${esc(safeHtml(c.html,imgAllowed(c)))}" onload="mxFit(this)"></iframe>`;
 if(!c.html&&MS.mode==='html'&&hasDesign(c)){const sm=smartMail(c.body);if(sm)return sm}
 const txt=String(c.body||''),lines=txt.split('\n'),long=lines.length>40||txt.length>3000,ex=!!MS.fullb[c.id],t=long&&!ex?lines.slice(0,24).join('\n').slice(0,2000):txt;
 return `<div class="mx-body">${rbody(t)}</div>`+(long?`<button class="btn mini mx-more" onclick="mxFull('${esc(c.id)}')">${ex?'Show less':'Show full message'}</button>`:'')}
function rbody(t){let h='',q=[],b=[];const fq=()=>{if(q.length){h+='<blockquote>'+linkc(q.join('\n'))+'</blockquote>';q=[]}},fb=()=>{if(b.length){h+=linkc(b.join('\n'));b=[]}};
  String(t||'').split('\n').forEach(l=>{if(/^>/.test(l)){fb();q.push(l.replace(/^>\s?/,''))}else{fq();b.push(l)}});fq();fb();return h}

const LSget=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
const LSset=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const hostOf=u=>{try{return new URL(u).hostname.toLowerCase()}catch(e){return ''}};
const imgAllowed=c=>{const a=peer(c.peer).addr;return !!MS.imgOk[c.id]||isInt(a)||LSget('asaxMailImg',[]).indexOf(a)>=0};
const hasRemote=c=>/<img[^>]+src\s*=\s*["']?https?:|url\(\s*["']?https?:/i.test(c.html||'');
function msgUrls(c){const m=((c.html||'')+' '+(c.body||'')).match(/https?:\/\/[^\s"'<>)\]]+/g)||[];return Array.from(new Set(m)).slice(0,60)}
function linkWarn(c){const w=[],seen={};msgUrls(c).forEach(u=>{const h=hostOf(u);if(!h||seen[h])return;seen[h]=1;
 if(/(^|\.)xn--/.test(h))w.push(h+' (look-alike characters)');else if(/^\d{1,3}(\.\d{1,3}){3}$/.test(h))w.push(h+' (raw IP address)');else if(/^(bit\.ly|tinyurl\.com|t\.co|goo\.gl|ow\.ly|is\.gd|cutt\.ly|rb\.gy|shorturl\.at)$/.test(h))w.push(h+' (shortened link)')});
 if(c.html){const re=/<a\s[^>]*href=["'](https?:\/\/[^"']+)["'][^>]*>([^<]{4,80})<\/a>/gi;let m;while((m=re.exec(c.html))){const t=m[2].trim();if(/^(https?:\/\/|www\.)\S+$/i.test(t)){const a=hostOf(m[1]).replace(/^www\./,''),b=hostOf(/^www\./i.test(t)?'https://'+t:t).replace(/^www\./,'');if(a&&b&&a!==b){w.push('A link says '+b+' but goes to '+a);break}}}}
 return w.slice(0,3)}
function findCode(c){if(c.box!=='in')return '';const t=((c.subject||'')+'\n'+(c.body||'')).slice(0,4000);
 const m=/(?:code|otp|pin|passcode|verification)\D{0,40}?(\d{4,8})(?!\d)/i.exec(t)||/(?:^|[^\d.])(\d{4,8})(?![\d.])[^\n]{0,30}\bis (?:your|the)\b/i.exec(t);
 return m&&!/^(19|20)\d\d$/.test(m[1])?m[1]:''}
function findUnsub(c){if(c.box!=='in')return '';let m;
 if(c.html){const re=/<a\s[^>]*href=["'](https?:\/\/[^"']+)["'][^>]*>([\s\S]{0,200}?)<\/a>/gi;while((m=re.exec(c.html))){if(/unsubscribe|opt.?out|manage (?:email )?preferences/i.test(m[2].replace(/<[^>]+>/g,'')+' '+m[1]))return m[1].replace(/&amp;/g,'&')}}
 const L=String(c.body||'').split('\n');for(let i=0;i<L.length;i++){if(/unsubscribe/i.test(L[i])){const u=/https?:\/\/[^\s<>)\]]+/.exec(L[i])||/https?:\/\/[^\s<>)\]]+/.exec(L[i+1]||'');if(u)return u[0]}}return ''}
function extras(c,out,intl){if(c.box==='draft'||c.body==null||c.loaded===false)return '';let h='';const ch=[],code=findCode(c),un=findUnsub(c);
 if(code)ch.push(`<button class="mx-tg ok" onclick="mxCopy('${esc(code)}')" title="Copy code">${I.clip} Copy code ${esc(code)}</button>`);
 if(un)ch.push(`<button class="mx-tg" onclick="mxUnsub()">Unsubscribe</button>`);
 if(ch.length)h+=`<div class="mx-chips">${ch.join('')}</div>`;
 if(!out&&!intl){const w=linkWarn(c);if(w.length)h+=`<div class="mx-sec wn">${I.warn}<div><b>Check these links</b>${w.map(esc).join('<br>')}</div></div>`}
 if(c.html&&hasRemote(c)&&!imgAllowed(c)){const p=peer(c.peer);h+=`<div class="mx-img"><span>Remote images are hidden to block trackers.</span><button class="btn mini" onclick="mxImg(0)">Load images</button><button class="btn mini" onclick="mxImg(1)">Always from ${esc(p.addr||'sender')}</button></div>`}
 return h}
function ctSave(a){const l=LSget('asaxMailCt',[]);a.forEach(x=>{x=String(x).trim().toLowerCase();if(x&&okAddr(x)&&l.indexOf(x)<0)l.push(x)});LSset('asaxMailCt',l.slice(-300))}
function ctList(){const m={};LSget('asaxMailCt',[]).forEach(a=>{m[a]=''});MS.items.forEach(i=>{if(i.box==='in'){const p=peer(i.peer),a=(p.addr||'').toLowerCase();if(a&&okAddr(a)&&!m[a])m[a]=p.name}});return Object.keys(m).slice(0,300).map(a=>[a,m[a]])}
function navBadge(){try{const t=document.title.replace(/^\(\d+\)\s*/,''),w=(MS.unread&&ME&&allowed())?'('+MS.unread+') '+t:t;if(document.title!==w)document.title=w}catch(x){}const b=document.getElementById('navMail');if(!b)return;const on=!!(ME&&allowed());b.classList.toggle('hide',!on);const e=b.querySelector('em');if(e){e.textContent=MS.unread>9?'9+':MS.unread;e.classList.toggle('hide',!MS.unread)}}
function paint(){try{navBadge();if(curView()==='mail')repaint()}catch(e){}}
function setUnread(n,by){if(MS.ready&&n>MS.unread&&!document.hidden)island('info','New mail',n+' unread message'+(n>1?'s':''));else if(MS.ready&&n>MS.unread&&document.hidden)try{if(window.Notification&&Notification.permission==='granted')new Notification('ASAX MAIL',{body:n+' unread message'+(n>1?'s':'')})}catch(e){}MS.unread=n;MS.counts.in=n;if(by)MS.by=by}
function applyState(s){MS.handle=s.handle;MS.address=s.address;MS.domain=s.domain;MS.admin=!!s.admin;MS.max=s.max||1;MS.boxes=s.boxes||[];MS.counts=Object.assign({},MS.counts,s.counts);setUnread(s.unread,s.by);if(MS.addr&&!MS.boxes.some(b=>b.h===MS.addr))MS.addr=''}

async function loadState(){try{applyState(await api('mailState'));MS.locked=false;MS.err=''}catch(e){if(e.code==='GATE')MS.locked=true;else if(e.code!=='STALE')MS.err=e.message}MS.ready=true;paint()}
async function loadBox(quiet){if(!MS.handle)return;const b=MS.box,ad=MS.addr;try{const r=await api('mailList',{box:b,addr:ad});if(b!==MS.box||ad!==MS.addr)return;MS.counts=Object.assign({},MS.counts,r.counts);setUnread(r.unread,r.by);const h=hsh([r.items,r.unread,r.counts]),chg=h!==MS.hl;if(chg){mxIngest(r.items);MS.hl=h}MS.lastOk=Date.now();const wb=MS.bl;MS.bl=false;if(chg||wb||!quiet)paint()}catch(e){MS.bl=false;if(e.code==='GATE'){MS.locked=true}else if(!quiet&&e.code!=='STALE')bad(e.message);paint()}}
function enter(){if(!allowed()){paint();return}try{if(window.Notification&&Notification.permission==='default'&&!LSget('asaxMailNp',0)){LSset('asaxMailNp',1);document.addEventListener('click',()=>{try{Notification.requestPermission()}catch(e){}},{once:true})}}catch(e){}MS.bl=!MS.items.length;(MS.ready?Promise.resolve():loadState()).then(()=>loadBox(true));paint()}

/* ── views ── */
function locked(){return `<div class="auth" style="max-width:480px"><div class="card center"><div class="tile" style="margin:0 auto 16px">${ICONS.lock}</div><h1 style="font-size:26px">ASAX MAIL is part of ASAX PAY</h1><p class="sub">Connect <b style="color:var(--text)">ASAX FINANCE</b> and turn on <b style="color:var(--text)">ASAX PAY</b> to unlock your ASAX mailbox.</p><button class="btn primary block" onclick="go('settings')">Open settings</button><button class="btn ghost block" style="margin-top:10px" onclick="go('systems')">View systems</button></div></div>`}
function claim(){return `<div class="auth" style="max-width:500px"><div class="card center"><div class="tile" style="margin:0 auto 16px">${I.mail}</div><h1 style="font-size:28px">Choose your ASAX address</h1><p class="sub">This is your permanent email on ASAX MAIL. Pick it carefully.</p>
 <label style="text-align:left">Address</label><div class="mx-claim"><input id="mxH" maxlength="24" placeholder="yourname" autocomplete="off" spellcheck="false" oninput="this.value=this.value.toLowerCase().replace(/[^a-z0-9._-]/g,'')" onkeydown="if(event.key==='Enter')mxClaim()"><span>@${esc(MS.domain)}</span></div>
 <button class="btn primary block" id="mxCb" onclick="mxClaim()">Claim address</button></div></div>`}
function side(){
 const f=BOXES.map(b=>{const n=cnt(b[0]),sh=n&&b[0]!=='star'&&b[0]!=='out';return `<button class="${b[0]===MS.box?'on':''}" data-k="f${b[0]}" title="${b[1]}" onclick="mxBox('${b[0]}')">${I[b[2]]}<span>${b[1]}</span>${sh?`<em>${n}</em>`:''}</button>`}).join('');
 const ad=(MS.boxes.length>1||MS.admin)?`<div class="mx-sh">Addresses</div><div class="mx-ad2"><button class="${!MS.addr?'on':''}" onclick="mxAddr('')"><span>All addresses</span>${MS.unread?`<em>${MS.unread}</em>`:''}</button>${MS.boxes.map(b=>`<button class="${MS.addr===b.h?'on':''}" data-k="b${esc(b.h)}" onclick="mxAddr('${esc(b.h)}')"><span>${esc(b.h)}@${b.open===false?' 🔒':''}</span>${MS.by[b.h]?`<em>${MS.by[b.h]}</em>`:''}</button>`).join('')}${MS.admin?`<button class="mx-mg" onclick="mxManage()">⚙ Manage addresses</button>`:''}</div>`:'';
 return `<div class="mx-sw"><button onclick="mxRail()" title="Collapse or expand sidebar">${I.pan}</button></div><button class="btn primary" onclick="mxCompose()" title="Compose">${I.pen}<span class="tx"> Compose</span></button><div class="mx-fo">${f}</div>${ad}`}
function ltool(L){const n=Object.keys(MS.chk).length,tr=MS.box==='trash',
 sa=`<span class="mx-ck${n&&n===L.length?' on':''}" onclick="mxAll()" title="Select all">${I.check}</span>`;let r;
 if(n)r=`${sa}<b class="mx-sel2">${n} selected</b><div class="mx-ba">`+(tr?`<button class="btn mini" onclick="mxBulk('restore')">${I.undo} Restore</button><button class="btn mini danger" onclick="mxBulk('delete')">${I.trash} Delete</button>`:`<button class="btn mini" onclick="mxBulk('read')">Read</button><button class="btn mini" onclick="mxBulk('unread')">Unread</button><button class="btn mini" onclick="mxBulk('star')">${I.star}</button><button class="btn mini danger" onclick="mxBulk('trash')">${I.trash}</button>`)+`</div>`;
 else r=`${sa}<div class="mx-fb">${[['all','All'],['unread','Unread'],['star','Starred'],['att','Files']].concat(Object.keys(snzMap()).some(k=>snzMap()[k]>Date.now())?[['snz','Snoozed']]:[]).map(f=>`<button class="${MS.f===f[0]?'on':''}" data-k="fl${f[0]}" onclick="mxFilter('${f[0]}')">${f[1]}</button>`).join('')}</div>${MS.box==='in'&&MS.unread?`<button class="mx-rf" onclick="mxReadAll()" title="Mark all as read">${I.check}</button>`:''}<button class="mx-rf${MS.spin?' mx-spin':''}" onclick="mxRefresh()" title="Refresh">${I.refresh}</button>`;
 return `<div class="mx-q2">${I.search}<input id="mxq" placeholder="Search · try from: has:file is:unread" value="${esc(MS.q)}" oninput="mxSearch(this.value)" autocomplete="off"></div><div class="mx-tr">${r}</div>`}
function list(v){if(MS.bl&&!v.length)return '<div class="skel" style="margin:14px"></div><div class="skel" style="margin:14px;width:70%"></div><div class="skel" style="margin:14px;width:85%"></div>';
 if(!v.length)return `<div class="empty mxe">${I.mail}${MS.q?'No messages match your search':MS.f!=='all'?'Nothing matches this filter':MS.box==='in'?'Your inbox is empty':'Nothing here'}</div>`;
 const multi=MS.boxes.length>1&&!MS.addr;let last='';
 return v.map(i=>{const g=grp(i.at),h=g!==last?`<div class="mx-gh" data-k="g${g}">${g}</div>`:'';last=g;const k=esc(i.id),pe=i.box==='in'?(peer(i.peer).name||peer(i.peer).addr):i.peer;
  return h+`<div class="mx-i${i.id===MS.sel?' on':''}${!i.read&&i.box==='in'?' un':''}${MS.nw&&MS.nw[i.id]?' nw':''}" data-k="${k}" onclick="mxOpen('${k}')"><span class="mx-ck${MS.chk[i.id]?' on':''}" onclick="event.stopPropagation();mxChk('${k}')">${I.check}</span>${av(pe)}<div class="mx-m"><div class="mx-t"><b>${esc(who(i))}</b><span>${tm(i.at)}</span></div><div class="mx-s">${esc(i.subject||'(no subject)')}${i.na?`<i class="mx-pc">${I.clip}${i.na}</i>`:''}${multi&&i.addr?`<span class="mx-ad">${esc(i.addr)}@</span>`:''}</div><div class="mx-p">${esc(i.preview||'')}</div></div><button class="mx-sb${i.star?' on':''}" onclick="event.stopPropagation();mxStar('${k}')" title="Star">${I.star}</button></div>`}).join('')}

/* delivery & security details: built only from what ASAX MAIL really knows about the message */
function trail(c,out,rcp,intl,p){
 const dom=MS.domain,mb=(c.addr?c.addr+'@'+dom:MS.address),T=tm(c.at);
 const step=(n,t,d,time)=>`<li class="d"><i>${I.check}</i><div><b>${t}</b><span>${d}</span></div>${time?`<time>${time}</time>`:''}</li>`;
 let s='';
 if(c.box==='draft')s=`<li><i>1</i><div><b>Draft saved</b><span>Not sent yet. Saved privately in your Drafts folder.</span></div><time>${T}</time></li>`;
 else if(out){
  s=step(1,'Composed and authenticated','Written from '+esc(mb)+' in your signed-in ASAX ACCOUNT session.')+step(2,'Screened by Sentinel','Sending passed ASAX Sentinel account-protection checks.')
   +`<li class="d"><i>${I.check}</i><div><b>Delivery</b>${rcp.map(a=>{const x=isInt(a);return `<div class="mx-rr"><span>${esc(a)}</span><em class="${x?'y':''}">${x?'Delivered instantly inside ASAX':'Relayed to external mail server'}</em></div>`}).join('')}</div><time>${T}</time></li>`
   +step(4,'Saved in Sent','A copy is kept in '+esc(mb)+' › Sent.');
 }else if(intl){
  s=step(1,'Composed and authenticated',esc(p.name||p.addr)+' wrote this while signed in to ASAX ACCOUNT.')+step(2,'Screened by Sentinel','The sender passed ASAX Sentinel account-protection checks.')
   +step(3,'Delivered instantly','Passed directly between ASAX mailboxes. It never left ASAX CLOUD.',T)+step(4,'Stored in your mailbox',esc(mb)+' › '+(c.trash?'Trash':'Inbox'));
 }else{
  s=step(1,'Sent from outside ASAX','Handed over by the sender’s mail provider for '+esc(p.addr||'unknown sender')+'.')+step(2,'Received by the ASAX mail gateway','Accepted by ASAX CLOUD at '+esc(dom)+'.',T)
   +step(3,'Matched to your address','Routed to '+esc(mb)+' and checked it was open to mail.')+step(4,'Stored in your mailbox',esc(mb)+' › '+(c.trash?'Trash':'Inbox'));
 }
 return s}
function details(c,out,rcp,intl,p){
 const dom=MS.domain,mb=c.addr?c.addr+'@'+dom:MS.address,att=c.att||[],tone=c.box==='draft'?'nt':out||intl?'ok':'wn';
 const title=c.box==='draft'?'Draft · not sent':out?'Sent securely':intl?'Verified ASAX sender':'External sender',
  sub=c.box==='draft'?'This message has not left your mailbox.':out?'Authenticated, screened and delivered through ASAX CLOUD.':intl?'Authenticated inside ASAX CLOUD. Never left the ASAX network.':'Arrived through the ASAX mail gateway and is not verified by ASAX.';
 const sender=out?esc((c.addr||'')+'@'+dom):esc(p.name?p.name+' <'+p.addr+'>':p.addr);
 const kv=[['From',sender],[out?'To':'Delivered to',out?esc(rcp.join(', ')||'(none)'):esc(mb)],['Date',esc(full(c.at))],['Subject',esc(c.subject||'(no subject)')],['Message ID','<span class="mono">&lt;'+esc(c.id)+'@'+esc(dom)+'&gt;</span>'],
  ['Route',c.box==='draft'?'Not sent':out?(rcp.every(isInt)?'Internal · ASAX to ASAX':rcp.some(isInt)?'Mixed · internal and external':'External · via ASAX CLOUD mail gateway'):(intl?'Internal · ASAX to ASAX':'External · inbound via ASAX CLOUD mail gateway')],
  ['Transport','Encrypted with HTTPS/TLS between your device and ASAX CLOUD'],
  ['Sender check',out||c.box==='draft'?'Sent as you from your authenticated session':intl?'Verified · authenticated ASAX ACCOUNT':'Not verified by ASAX · SPF and DKIM results are not stored for this message'],
  ['Attachments',att.length?esc(att.length+' file'+(att.length>1?'s':'')+' · '+att.map(a=>a.name).join(', '))+'<br><span style="color:var(--text-3)">Executable file types are blocked</span>':'None'],
  ['Storage','Private ASAX CLOUD mailbox · Trash empties after 30 days']];
 return `<div class="mx-dc"><div class="mx-cert"><div class="mx-seal ${tone==='nt'?'':tone}">${tone==='wn'?I.warn:I.shield}</div><div><b>${title}</b><span>${sub}</span></div></div><ul class="mx-tl">${trail(c,out,rcp,intl,p)}</ul><div class="mx-kv">${kv.map(r=>`<div>${r[0]}</div><div>${r[1]}</div>`).join('')}</div></div>`}
function reader(){const c=MS.cur;if(!c)return `<div class="card mx-rd mx-empty"><div>${I.mail}<br>Select a message to read</div></div>`;
 const p=peer(c.peer),out=c.box==='out'||c.box==='draft',rcp=out?String(c.peer||'').split(/[,;]\s*/).filter(Boolean):[],intl=!out&&isInt(p.addr),L=vis(),ix=L.findIndex(x=>x.id===c.id);
 const nm=out?'You':(p.name||p.addr),adr=out?(c.addr?c.addr+'@'+MS.domain:MS.address):p.addr;
 const tool=c.trash?`<button class="btn mx-back" onclick="mxBack()">${I.back}</button><button class="btn" onclick="mxDo('restore')">${I.undo} <span>Restore</span></button><button class="btn danger" onclick="mxDo('delete')">${I.trash} <span>Delete forever</span></button>`
  :`<button class="btn ic mx-back" onclick="mxBack()">${I.back}</button><button class="btn ic" title="Newer" onclick="mxNav(-1)"${ix<=0?' disabled':''}>${I.up}</button><button class="btn ic" title="Older" onclick="mxNav(1)"${ix<0||ix>=L.length-1?' disabled':''}>${I.dn}</button><button class="btn primary" onclick="mxReply()">${I.reply} <span>Reply</span></button><button class="btn" onclick="mxFwd()">${I.fwd} <span>Forward</span></button><button class="btn ic" title="${c.star?'Unstar':'Star'}" onclick="mxDo('${c.star?'unstar':'star'}')" style="${c.star?'color:#ffd98a':''}">${I.star}</button>${c.box==='in'?`<button class="btn ic" title="Mark unread" onclick="mxDo('unread')">${I.mail}</button><button class="btn ic" title="Snooze (z)" onclick="mxSnooze()"><svg class="mxi" viewBox="0 0 24 24"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M5 4L3 6M19 4l2 2"/></svg></button>`:''}<button class="btn ic danger" title="Trash" onclick="mxDo('trash')">${I.trash}</button><span class="sp"></span><button class="btn ic" title="${MS.lc?'Show message list':'Widen reader'}" onclick="mxLc()">${MS.lc?I.cmp:I.exp}</button><button class="btn ic" title="Print" onclick="mxPrint()">${I.print}</button><button class="btn ic" title="Download .eml" onclick="mxEml()">${I.down}</button><button class="btn ic" title="View source" onclick="mxSrc()">${I.code}</button>`;
 const atts=(c.att&&c.att.length)?`<div class="mx-att">${c.att.map((a,i)=>{const th=MS.th[c.id+'|'+a.id];return `<div class="mx-atc" data-k="a${esc(a.id)}">${th?`<img class="mx-th" src="${th}" alt="" onclick="mxView(${i})">`:`<div class="mx-fi" onclick="mxView(${i})" style="cursor:pointer">${esc(ext(a.name))}</div>`}<div class="mx-an"><b>${esc(a.name)}</b><span>${esc(fmt(a.size)||a.type||'')}</span></div><button class="btn mini" onclick="mxDl(${i})">Download</button></div>`}).join('')}</div>`:'';
 const body=c.body==null?'<div class="skel"></div>':(c.loaded===false?`<div class="mx-note">${esc(c.error||'This message hasn\'t loaded yet.')}<br><button class="btn mini" onclick="mxReload()">Load message</button></div>`:bodyHtml(c));
 const bl={in:'Inbox',out:'Sent',draft:'Draft'}[c.box]||'';
 const ban=c.box==='draft'?'':out?`<div class="mx-sec ok">${I.shield}<div><b>Sent securely through ASAX CLOUD</b>${rcp.filter(isInt).length} internal and ${rcp.filter(a=>!isInt(a)).length} external recipient${rcp.length>1?'s':''}. Screened by Sentinel before delivery.</div></div>`
  :intl?`<div class="mx-sec ok">${I.shield}<div><b>Verified ASAX sender</b>This message was sent from inside ASAX MAIL and never left ASAX CLOUD.</div></div>`
  :`<div class="mx-sec wn">${I.warn}<div><b>External sender</b>This came from outside ASAX and the sender is not verified. Be careful with links and attachments.</div></div>`;
 return `<div class="card mx-rd"><div class="mx-rt">${tool}</div><div class="mx-rb"><h2>${esc(c.subject||'(no subject)')}</h2>
 <div class="mx-tags">${bl?`<span class="mx-tg">${bl}</span>`:''}${c.box==='draft'?'':out||intl?`<span class="mx-tg ok">${I.shield}${out?'Sent securely':'Verified ASAX'}</span>`:`<span class="mx-tg wn">${I.warn}External</span>`}${c.star?`<span class="mx-tg wn">★ Starred</span>`:''}${(c.att&&c.att.length)?`<span class="mx-tg">${I.clip}${c.att.length} attachment${c.att.length>1?'s':''}</span>`:''}${hasDesign(c)?`<button class="mx-tg" onclick="mxMode()">${MS.mode==='html'?'View as plain text':'View designed'}</button>`:''}</div>
 <div class="mx-meta">${av(out?c.addr||'me':(p.name||p.addr),44)}<div class="mx-mi"><b>${esc(nm)}</b><span class="ad">&lt;${esc(adr)}&gt;</span><div class="mx-to">to ${esc(out?rcp.join(', ')||'(no recipient)':'me ('+(c.addr?c.addr+'@'+MS.domain:MS.address)+')')}<button onclick="mxDet()">${MS.det?'Hide details':'Show details'}</button></div></div><div class="mx-dt">${esc(full(c.at))}</div></div>
 ${ban}${extras(c,out,intl)}${body}${atts}<div class="mx-act"><button class="btn primary" onclick="${c.box==='draft'?`mxOpen('${esc(c.id)}')`:'mxReply()'}">${I.reply} ${c.box==='draft'?'Edit draft':'Reply'}</button><button class="btn" onclick="mxFwd()">${I.fwd} Forward</button></div>
 <div class="mx-dh" onclick="mxDet()"><span>Delivery &amp; security</span><button>${MS.det?'Hide':'Show'}</button></div><div class="mx-acc${MS.det?' open':''}"><div>${details(c,out,rcp,intl,p)}</div></div></div></div>`}
function RMail(){
 const H=`<div class="sechead mx-hd"><div><span class="mono">ASAX MAIL</span><h1 style="margin-top:6px">Mail</h1><p class="sub">${MS.address?esc(MS.address):'Your ASAX address, sent securely from ASAX CLOUD.'}</p>${MS.handle&&!MS.locked&&allowed()?liveBar():''}</div>${MS.handle&&!MS.locked&&allowed()?`<button class="btn primary mx-hc" onclick="mxCompose()">${I.pen} Compose</button>`:''}</div>`;
 if(!allowed()||MS.locked)return H+locked();
 if(!MS.ready)return H+'<div class="card"><div class="skel"></div></div>';
 if(MS.err&&!MS.handle)return H+`<div class="card center"><p class="sub">${esc(MS.err)}</p><button class="btn primary" style="margin-top:14px" onclick="mxRetry()">Try again</button></div>`;
 if(!MS.handle)return H+claim();
 const L=vis();
 return H+`<div class="mx-app${MS.sel?' open':''}${(MS.railU===undefined?!!MS.sel:MS.railU)?' rail':''}${MS.lc&&MS.sel?' lc':''}"><aside class="card mx-side">${side()}</aside><section class="card mx-l">${ltool(L)}${MS.pill?`<button class="mx-newp" onclick="mxTop()">↑ ${MS.pill} new</button>`:''}<div class="mx-ls">${list(L)}${MS.box==='trash'&&MS.items.length?`<div style="text-align:center;padding:10px"><button class="link" onclick="mxEmpty()">Empty trash</button><div class="mono" style="margin-top:6px">Deleted after 30 days</div></div>`:''}</div></section><div class="mx-r">${reader()}</div></div>`}
RV.mail=RMail;NEED.mail=['me','prefs'];

/* ── attachments ── */
function b2blob(r){const bin=atob(r.data),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return new Blob([u],{type:r.type||'application/octet-stream'})}
async function attGet(m,a){const k=m.id+'|'+a.id;if(MS.blobs[k])return MS.blobs[k];const r=await api('mailAtt',{id:m.id,att:a.id});MS.blobs[k]=r;return r}
function thumbs(m){(m.att||[]).forEach(a=>{if(!isImg(a.type)||(a.size&&a.size>3145728))return;const k=m.id+'|'+a.id;if(MS.th[k])return;attGet(m,a).then(r=>{MS.th[k]='data:'+r.type+';base64,'+r.data;if(MS.sel===m.id)paint()}).catch(()=>{})})}
async function mxDl(i){const c=MS.cur,a=c&&c.att[i];if(!a)return;try{island('load','Fetching '+a.name+'…');const r=await attGet(c,a),url=URL.createObjectURL(b2blob(r)),el=document.createElement('a');el.href=url;el.download=a.name;document.body.appendChild(el);el.click();el.remove();setTimeout(()=>URL.revokeObjectURL(url),5000);ok('Downloaded',a.name)}catch(e){bad(e.message)}}
async function mxView(i){const c=MS.cur,a=c&&c.att[i];if(!a)return;
 if(!isImg(a.type)&&!/pdf/i.test(a.type))return mxDl(i);
 try{island('load','Opening '+a.name+'…');const r=await attGet(c,a);hideIsland();
  if(isImg(a.type)){const m=modal('<img class="mx-lb" src="data:'+r.type+';base64,'+r.data+'" alt="'+esc(a.name)+'"><div class="mx-cf"><span class="sp1 mono">'+esc(a.name)+'</span><button class="btn" id="lbD">Download</button><button class="btn primary" id="lbC">Close</button></div>');m.querySelector('.card').classList.add('mx-comp');$('#lbC').onclick=closeModal;$('#lbD').onclick=()=>mxDl(i)}
  else window.open(URL.createObjectURL(b2blob(r)),'_blank')}catch(e){bad(e.message)}}

/* ── actions ── */
function mxRetry(){MS.ready=false;MS.err='';paint();enter()}
function mxSearch(v){MS.q=v;paint()}
function mxBox(b){MS.box=b;MS.sel=null;MS.cur=null;MS.items=[];MS.hl=0;MS.bl=true;MS.chk={};paint();loadBox()}
function mxAddr(a){MS.addr=a;MS.sel=null;MS.cur=null;MS.items=[];MS.hl=0;MS.bl=true;MS.chk={};paint();loadBox()}
function mxBack(){MS.sel=null;MS.cur=null;MS.lc=false;paint()}
function mxFilter(f){MS.f=f;MS.chk={};paint()}
function mxDet(){MS.det=!MS.det;paint()}
function mxRail(){MS.railU=!(MS.railU===undefined?!!MS.sel:MS.railU);paint()}
function mxLc(){MS.lc=!MS.lc;paint()}
function mxMode(){MS.mode=MS.mode==='html'?'text':'html';paint()}
function mxFull(id){MS.fullb[id]=!MS.fullb[id];paint()}
async function mxRefresh(){MS.spin=true;paint();try{await loadState();await loadBox(true)}finally{MS.spin=false;paint()}}
function mxChk(id){if(MS.chk[id])delete MS.chk[id];else MS.chk[id]=1;paint()}
function mxAll(){const L=vis();if(L.length&&L.every(i=>MS.chk[i.id]))MS.chk={};else{MS.chk={};L.forEach(i=>{MS.chk[i.id]=1})}paint()}
async function mxBulk(op){const ids=Object.keys(MS.chk);if(!ids.length)return;
 if(op==='delete'&&!confirm('Delete '+ids.length+' message'+(ids.length>1?'s':'')+' forever?'))return;
 const has=id=>ids.indexOf(id)>=0;
 if(op==='trash'||op==='delete'||op==='restore'||(op==='unstar'&&MS.box==='star'))MS.items=MS.items.filter(i=>!has(i.id));
 else MS.items.forEach(i=>{if(has(i.id)){if(op==='star')i.star=true;else if(op==='unstar')i.star=false;else if(op==='read')i.read=true;else if(op==='unread')i.read=false}});
 if(MS.sel&&has(MS.sel)&&(op==='trash'||op==='delete'||op==='restore')){MS.sel=null;MS.cur=null}
 MS.chk={};MS.hl=0;paint();
 try{await api('mailAct',{ids:ids,op:op});ok(({trash:'Moved to trash',restore:'Restored',delete:'Deleted',star:'Starred',read:'Marked read',unread:'Marked unread'})[op]+' · '+ids.length);loadBox(true)}catch(e){bad(e.message);loadBox(true)}}
async function mxReadAll(){const ids=MS.items.filter(i=>i.box==='in'&&!i.read).map(i=>i.id);if(!ids.length)return;MS.items.forEach(i=>{if(i.box==='in')i.read=true});MS.unread=Math.max(0,MS.unread-ids.length);MS.hl=0;paint();
 try{for(let k=0;k<ids.length;k+=100)await api('mailAct',{ids:ids.slice(k,k+100),op:'read'});ok('Marked as read',ids.length+' message'+(ids.length>1?'s':''));loadBox(true);loadState()}catch(e){bad(e.message);loadBox(true)}}
function mxImg(always){const c=MS.cur;if(!c)return;MS.imgOk[c.id]=1;if(always){const a=peer(c.peer).addr,l=LSget('asaxMailImg',[]);if(a&&l.indexOf(a)<0){l.push(a);LSset('asaxMailImg',l.slice(-200))}}paint()}
function mxUnsub(){const c=MS.cur,u=c&&findUnsub(c);if(u)window.open(u,'_blank','noopener,noreferrer')}
function mxCopy(t){try{navigator.clipboard.writeText(String(t)).then(()=>ok('Copied',String(t)),()=>bad('Could not copy'))}catch(e){bad('Could not copy')}}
async function mxStar(id){const x=MS.items.find(z=>z.id===id);if(!x)return;x.star=!x.star;const op=x.star?'star':'unstar';if(MS.cur&&MS.cur.id===id)MS.cur.star=x.star;if(MS.box==='star'&&!x.star){MS.items=MS.items.filter(z=>z.id!==id);if(MS.sel===id){MS.sel=null;MS.cur=null}}MS.hl=0;paint();try{await api('mailAct',{ids:[id],op:op});loadBox(true)}catch(e){bad(e.message);loadBox(true)}}
async function mxClaim(){const h=($('#mxH').value||'').trim();if(!/^[a-z][a-z0-9._-]{1,22}[a-z0-9]$/.test(h))return bad('Pick a valid address','3–24 letters, numbers, . - _ and start with a letter');
 const r=await busy($('#mxCb'),'Claiming address…',()=>api('mailClaim',{handle:h})).catch(()=>null);if(!r)return;applyState(r);ok('Address ready',r.address);MS.bl=true;paint();loadBox()}
async function openMsg(id,quiet){try{const r=await api('mailGet',{id});if(MS.sel!==id)return;MS.cur=r.item;const x=MS.items.find(z=>z.id===id);if(x)x.read=true;paint();thumbs(r.item);if(!quiet)loadState()}catch(e){bad(e.message)}}
async function mxOpen(id){const it=MS.items.find(x=>x.id===id)||(MS.cur&&MS.cur.id===id?MS.cur:null);if(!it)return;
 if(it.box==='draft'&&!it.trash){try{const r=await api('mailGet',{id});return compose({id,to:r.item.peer,subject:r.item.subject,body:r.item.body,from:r.item.addr,title:'Edit draft'})}catch(e){return bad(e.message)}}
 MS.sel=id;MS.cur=Object.assign({},it,{body:null,att:[]});paint();openMsg(id)}
function mxNav(d){const L=vis(),i=L.findIndex(x=>x.id===MS.sel),n=L[i+d];if(n)mxOpen(n.id)}
async function mxReload(){const c=MS.cur;if(!c)return;MS.cur=Object.assign({},c,{body:null});paint();await openMsg(c.id,true);if(MS.cur&&MS.cur.loaded===false)bad('Still couldn\'t load',MS.cur.error||'');else loadBox(true)}
async function mxDo(op){const c=MS.cur;if(!c)return;const id=c.id;
 if(op==='delete'&&!confirm('Delete this message forever?'))return;
 if(op==='star'||op==='unstar'){c.star=op==='star';const x=MS.items.find(z=>z.id===id);if(x)x.star=c.star}
 else if(op==='unread'){const x=MS.items.find(z=>z.id===id);if(x)x.read=false;MS.sel=null;MS.cur=null}
 else{MS.items=MS.items.filter(z=>z.id!==id);MS.sel=null;MS.cur=null}
 MS.hl=0;paint();try{await api('mailAct',{ids:[id],op});ok(({trash:'Moved to trash',restore:'Restored',delete:'Deleted',star:'Starred',unstar:'Unstarred',unread:'Marked unread'})[op]);loadBox(true)}catch(e){bad(e.message);loadBox(true)}}
async function mxEmpty(){if(!confirm('Permanently delete everything in Trash?'))return;try{await api('mailAct',{ids:MS.items.map(i=>i.id),op:'delete'});MS.items=[];MS.hl=0;ok('Trash emptied');paint();loadBox(true)}catch(e){bad(e.message)}}
function mxReply(){const c=MS.cur;if(!c)return;const ri=replyInfo(c);if(!ri.ok)return bad(ri.why);
 const p=peer(c.peer),q=(c.body||'').split('\n').map(l=>'> '+l).join('\n');
 compose({title:'Reply',from:c.addr,to:c.box==='out'?c.peer:p.addr,subject:/^re:/i.test(c.subject)?c.subject:'Re: '+c.subject,body:'\n\nOn '+full(c.at)+', '+(p.name||p.addr)+' wrote:\n'+q})}
function mxFwd(){const c=MS.cur;if(!c)return;const p=peer(c.peer),out=c.box==='out'||c.box==='draft';
 if(c.att&&c.att.length)island('info','Attachments aren\'t forwarded','Re-attach files if needed');
 compose({title:'Forward',from:c.addr,subject:/^fwd?:/i.test(c.subject)?c.subject:'Fwd: '+c.subject,body:'\n\n---------- Forwarded message ----------\nFrom: '+(out?(c.addr||'')+'@'+MS.domain:(p.name?p.name+' <'+p.addr+'>':p.addr))+'\nDate: '+full(c.at)+'\nSubject: '+c.subject+'\nTo: '+(out?c.peer:(c.addr||'')+'@'+MS.domain)+'\n\n'+(c.body||''),focusTo:true})}
function mxCompose(){compose({from:MS.addr})}
const hv=s=>String(s==null?'':s).replace(/[\r\n]+/g,' ');
function emlText(c){const p=peer(c.peer),out=c.box==='out'||c.box==='draft',mb=(c.addr||'')+'@'+MS.domain;
 return ['From: '+hv(out?mb:(p.name?p.name+' <'+p.addr+'>':p.addr)),'To: '+hv(out?c.peer:mb),'Subject: '+hv(c.subject),'Date: '+new Date(c.at).toUTCString(),'Message-ID: <'+c.id+'@'+MS.domain+'>','X-ASAX-Route: '+((out?String(c.peer).split(/[,;]\s*/).every(isInt):isInt(p.addr))?'internal':'external'),'X-ASAX-Mailbox: '+mb,'MIME-Version: 1.0','Content-Type: text/plain; charset=UTF-8','','',c.body||''].join('\r\n')}
function mxEml(){const c=MS.cur;if(!c)return;const url=URL.createObjectURL(new Blob([emlText(c)],{type:'message/rfc822'})),el=document.createElement('a');el.href=url;el.download=((c.subject||'message').replace(/[^\w\- ]+/g,'').trim().slice(0,60)||'message')+'.eml';document.body.appendChild(el);el.click();el.remove();setTimeout(()=>URL.revokeObjectURL(url),4000);ok('Saved as .eml','Attachments are not included')}
function mxSrc(){const c=MS.cur;if(!c)return;const m=modal('<div class="mx-ch"><div><span class="mono">ASAX MAIL</span><h2>Message source</h2></div></div><pre class="mx-src">'+esc(emlText(c))+'</pre><div class="mx-cf"><button class="btn" id="srC">Copy</button><button class="btn primary" id="srX">Close</button></div>');m.querySelector('.card').classList.add('mx-comp');$('#srX').onclick=closeModal;$('#srC').onclick=()=>{try{navigator.clipboard.writeText(emlText(c));ok('Copied')}catch(e){bad('Could not copy')}}}
function mxPrint(){const c=MS.cur;if(!c)return;const p=peer(c.peer),out=c.box==='out'||c.box==='draft',mb=(c.addr||'')+'@'+MS.domain,w=window.open('','_blank');if(!w)return bad('Allow pop-ups to print');
 w.document.write('<!doctype html><title>'+esc(c.subject||'Message')+'</title><style>body{font:14px/1.6 Arial,sans-serif;max-width:720px;margin:30px auto;color:#111;padding:0 16px}h1{font-size:21px}.m{color:#444;font-size:13px;border-top:1px solid #ccc;border-bottom:1px solid #ccc;padding:10px 0;margin:14px 0 18px}pre{white-space:pre-wrap;font:inherit}.f{margin-top:34px;color:#888;font-size:12px;border-top:1px solid #ddd;padding-top:8px}</style><h1>'+esc(c.subject||'(no subject)')+'</h1><div class="m"><b>From:</b> '+esc(out?mb:(p.name?p.name+' <'+p.addr+'>':p.addr))+'<br><b>To:</b> '+esc(out?c.peer:mb)+'<br><b>Date:</b> '+esc(full(c.at))+'<br><b>Route:</b> '+((out?String(c.peer).split(/[,;]\s*/).every(isInt):isInt(p.addr))?'Internal ASAX delivery':'External via ASAX CLOUD gateway')+'</div><pre>'+esc(c.body||'')+'</pre><div class="f">Printed from ASAX MAIL · ASAX CLOUD</div>');w.document.close();w.focus();setTimeout(()=>{try{w.print()}catch(e){}},300)}

/* ── compose ── */
const rd=f=>new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(String(r.result).split(',')[1]||'');r.onerror=()=>rej(new Error('Could not read '+f.name));r.readAsDataURL(f)});
function compose(o){
 const files=[],rc=[],multi=MS.boxes.length>1,def=o.from&&MS.boxes.some(b=>b.h===o.from)?o.from:(MS.boxes[0]||{}).h;let dirty=false,saving=false;
 const m=modal(`<div class="mx-ch"><div><span class="mono">ASAX MAIL</span><h2>${esc(o.title||'New message')}</h2></div><button class="mx-x" id="mxClose" title="Save and close">×</button></div>
 <div class="mx-row"><span class="mx-lb2">From</span>${multi?`<select class="mx-sel" id="mxFr">${MS.boxes.map(b=>`<option value="${esc(b.h)}"${b.h===def?' selected':''}>${esc(b.n?b.n+' — ':'')}${esc(b.h)}@${esc(MS.domain)}</option>`).join('')}</select>`:`<span class="mx-fx">${esc(def)}@${esc(MS.domain)}</span>`}</div>
 <div class="mx-row"><span class="mx-lb2">To</span><div class="mx-rc" id="mxRc"><input id="mxTi" list="mxDl" placeholder="Add recipients" autocomplete="off" spellcheck="false"><datalist id="mxDl">${ctList().map(x=>`<option value="${esc(x[0])}">${esc(x[1])}</option>`).join('')}</datalist></div></div>
 <div class="mx-row"><span class="mx-lb2">Subject</span><input id="mxSu" maxlength="150" placeholder="Subject"></div>
 <textarea class="mx-ta" id="mxBo" placeholder="Write your message…"></textarea>
 <div class="mx-fl" id="mxFl"></div><div class="mx-tpl" id="mxTpl" hidden></div><input type="file" id="mxFi" multiple hidden>
 <div class="mx-cf"><button class="btn" id="mxAt">${I.clip} Attach</button><button class="btn" id="mxSg">${I.sig} Signature</button><button class="btn" id="mxTp">${I.file} Templates</button><span class="mx-st2" id="mxSt"></span><button class="btn ghost" id="mxX">Discard</button><button class="btn" id="mxD">Save draft</button><button class="btn primary" id="mxS">${I.send} Send</button></div>`);
 const card=m.querySelector('.card');card.classList.add('mx-comp');
 const from=()=>($('#mxFr')?$('#mxFr').value:def);
 const drawRc=()=>{const box=$('#mxRc'),inp=$('#mxTi');if(!box)return;box.querySelectorAll('.mx-rcp').forEach(n=>n.remove());rc.forEach((a,i)=>{const s=document.createElement('span'),g=okAddr(a);s.className='mx-rcp'+(g?'':' bad')+(g&&isInt(a)?' int':'');s.title=g?(isInt(a)?'ASAX address · delivered instantly':'External address'):'Not a valid email address';s.innerHTML=esc(a)+'<button title="Remove">×</button>';s.querySelector('button').onclick=()=>{rc.splice(i,1);drawRc();dirty=true};box.insertBefore(s,inp)})};
 const commit=()=>{const inp=$('#mxTi');if(!inp||!inp.value.trim())return;const keep=[];inp.value.split(/[\s,;]+/).forEach(x=>{x=x.replace(/^<|>$/g,'').toLowerCase();if(!x)return;if(x.indexOf('@')>0){if(rc.indexOf(x)<0&&rc.length<10)rc.push(x)}else keep.push(x)});inp.value=keep.join(' ');drawRc();dirty=true};
 const get=()=>{commit();return{id:o.id,from:from(),to:rc.join(', '),subject:$('#mxSu').value,body:$('#mxBo').value}};
 const draw=()=>{const tot=files.reduce((s,x)=>s+x.size,0);$('#mxFl').innerHTML=files.map((f,i)=>`<span class="mx-fc">${I.clip} ${esc(f.name)} <small class="mono">${esc(fmt(f.size))}</small><button data-i="${i}" title="Remove">×</button></span>`).join('')+(files.length?`<span class="mx-fc" style="border-style:dashed">${files.length}/3 · ${esc(fmt(tot))} of 7 MB</span>`:'');$('#mxFl').querySelectorAll('button').forEach(b=>b.onclick=()=>{files.splice(+b.dataset.i,1);draw()})};
 const addFiles=async list=>{for(const f of list){if(files.length>=3){bad('Up to 3 attachments');break}
  if(/\.(exe|bat|cmd|scr|js|vbs|msi|jar|com|ps1|dll)$/i.test(f.name)){bad('Blocked file type',f.name);continue}
  if(f.size>5242880||files.reduce((s,x)=>s+x.size,0)+f.size>7340032){bad('File too large','5 MB per file, 7 MB total');continue}
  try{files.push({name:f.name,type:f.type,size:f.size,data:await rd(f)})}catch(x){bad(x.message)}}draw();dirty=true};
 (o.to?String(o.to).split(/[,;]\s*/):[]).forEach(x=>{x=x.trim().toLowerCase();if(x&&rc.indexOf(x)<0)rc.push(x)});drawRc();
 $('#mxSu').value=o.subject||'';$('#mxBo').value=o.body||'';if(!o.id&&!o.body){const sg=LSget('asaxMailSig','');if(sg){$('#mxBo').value='\n\n'+sg;try{$('#mxBo').setSelectionRange(0,0)}catch(e){}}}
 const ti=$('#mxTi'),bo=$('#mxBo');(rc.length&&!o.focusTo?bo:ti).focus();if(rc.length&&!o.focusTo){try{bo.setSelectionRange(0,0);bo.scrollTop=0}catch(e){}}
 ti.onkeydown=e=>{if(e.key===','||e.key===';'||e.key===' '||e.key==='Enter'){if(ti.value.indexOf('@')>0){e.preventDefault();commit()}else if(e.key==='Enter')e.preventDefault()}else if(e.key==='Backspace'&&!ti.value&&rc.length){rc.pop();drawRc();dirty=true}};
 ti.onpaste=()=>setTimeout(commit,0);ti.onblur=commit;ti.oninput=e=>{dirty=true;if(e&&(!e.inputType||e.inputType==='insertReplacementText'))commit()};
 $('#mxSu').oninput=()=>{dirty=true};bo.oninput=()=>{dirty=true};
 const tp=$('#mxTpl');
 const drawTp=()=>{const L=LSget('asaxMailTpl',[]),hs=!!LSget('asaxMailSig','');tp.innerHTML=`<div class="mx-tph"><b>Quick replies</b><span>Click to insert</span></div><div class="mx-tpc">${L.length?L.map((t,i)=>`<span class="mx-fc"><a href="#" data-i="${i}" class="tpi" style="color:inherit;text-decoration:none">${esc(t.n)}</a><button data-d="${i}" title="Delete">×</button></span>`).join(''):'<span class="mono" style="font-size:12px">No templates yet</span>'}</div><div class="mx-tpa"><button class="btn mini" id="tpS">Save message as template</button><button class="btn mini" id="tpG">Save message as signature</button>${hs?'<button class="btn mini" id="tpX">Clear signature</button>':''}</div>`;
  tp.querySelectorAll('.tpi').forEach(a=>a.onclick=e=>{e.preventDefault();const t=L[+a.dataset.i];if(!t)return;const p0=bo.selectionStart||0;bo.value=bo.value.slice(0,p0)+t.b+bo.value.slice(p0);dirty=true;bo.focus();try{bo.setSelectionRange(p0+t.b.length,p0+t.b.length)}catch(x){}});
  tp.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{L.splice(+b.dataset.d,1);LSset('asaxMailTpl',L);drawTp()});
  $('#tpS').onclick=()=>{const b=bo.value.trim();if(!b)return bad('Write the message first');const n=(prompt('Template name','')||'').trim().slice(0,30);if(!n)return;L.push({n:n,b:b.slice(0,5000)});LSset('asaxMailTpl',L.slice(-20));ok('Template saved');drawTp()};
  $('#tpG').onclick=()=>{const b=bo.value.trim();if(!b)return bad('Type your signature in the message first');LSset('asaxMailSig',b.slice(0,500));ok('Signature saved','Added to every new message');drawTp()};
  const x=$('#tpX');if(x)x.onclick=()=>{LSset('asaxMailSig','');ok('Signature cleared');drawTp()}};
 $('#mxTp').onclick=()=>{tp.hidden=!tp.hidden;if(!tp.hidden)drawTp()};
 $('#mxAt').onclick=()=>$('#mxFi').click();
 $('#mxFi').onchange=async e=>{await addFiles(Array.from(e.target.files));e.target.value=''};
 card.addEventListener('dragover',e=>{e.preventDefault();card.classList.add('mx-drop')});card.addEventListener('dragleave',()=>card.classList.remove('mx-drop'));
 card.addEventListener('drop',e=>{e.preventDefault();card.classList.remove('mx-drop');if(e.dataTransfer&&e.dataTransfer.files)addFiles(Array.from(e.dataTransfer.files))});
 $('#mxSg').onclick=()=>{const sv=LSget('asaxMailSig',''),nmv=(typeof ME!=='undefined'&&ME&&(ME.name||ME.firstName))||'',s=sv?'\n\n'+sv:'\n\n— '+(nmv?nmv+'\n':'')+from()+'@'+MS.domain+'\nASAX CLOUD';if(bo.value.indexOf(s.trim())<0){bo.value=bo.value.replace(/\s+$/,'')+s;dirty=true}bo.focus()};
 const hasC=g=>g.body.trim()||g.to.trim()||g.subject.trim();
 const stat=t=>{const s=$('#mxSt');if(s)s.textContent=t};
 const saveDraft=async quiet=>{if(saving)return null;saving=true;try{const r=await api('mailDraft',get());o.id=r.id;dirty=false;stat('Draft saved '+new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}));if(!quiet)ok('Draft saved',files.length?'Attachments aren\'t kept in drafts':'');if(MS.box==='draft')loadBox(true);loadState();return r}catch(e){if(!quiet)bad(e.message);return null}finally{saving=false}};
 const timer=setInterval(()=>{if(!$('#mxBo')){clearInterval(timer);return}if(dirty&&hasC(get()))saveDraft(true)},12000);
 $('#mxClose').onclick=async()=>{if(pend){clearInterval(pend.t);pend=null}const g=get();if(dirty&&hasC(g)){await saveDraft(true);island('info','Saved to Drafts')}clearInterval(timer);closeModal()};
 $('#mxX').onclick=async()=>{const g=get();if(hasC(g)&&!confirm('Discard this message?'))return;clearInterval(timer);if(o.id){try{await api('mailAct',{ids:[o.id],op:'delete'});loadBox(true);loadState()}catch(e){}}closeModal()};
 $('#mxD').onclick=()=>{busy($('#mxD'),'Saving draft…',()=>saveDraft(false)).catch(()=>null)};
 const done=addrs=>{clearInterval(timer);card.innerHTML=`<div class="mx-ok"><div class="mx-ring">${I.check}</div><h2>Message sent</h2><p class="sub">Handed to ASAX CLOUD and screened by Sentinel.</p><ul class="mx-rl">${addrs.map(a=>`<li class="mx-rr"><span>${esc(a)}</span><em class="${isInt(a)?'y':''}">${isInt(a)?'Delivered instantly':'Relayed externally'}</em></li>`).join('')}</ul><button class="btn primary block" id="mxOkB">Done</button></div>`;$('#mxOkB').onclick=closeModal;setTimeout(()=>{if($('#mxOkB'))closeModal()},3800)};
 let pend=null;
 const doSend=async g=>{const b=$('#mxS'),fl=files.map(f=>({name:f.name,type:f.type,data:f.data})),run=()=>api('mailSend',Object.assign({},g,{files:fl})),addrs=g.to.split(/[,;]\s*/).filter(Boolean);let r=null;
  try{r=await(b?busy(b,'Sending…',run):run())}catch(e){if(!b)bad(e.message);return}
  if(!r)return;ctSave(addrs);if(document.body.contains(card))done(addrs);else ok('Message sent');loadBox(true);loadState()};
 const send=async()=>{if(pend){clearInterval(pend.t);pend=null;const b0=$('#mxS');if(b0)b0.innerHTML=I.send+' Send';stat('Send cancelled');return}const g=get();if(!g.to.trim())return bad('Add a recipient');if(rc.some(a=>!okAddr(a)))return bad('Fix recipients','Remove or correct the red addresses');
  if(!g.subject.trim()&&!confirm('Send without a subject?'))return;
  let n=5;const b1=$('#mxS');b1.innerHTML='Undo ('+n+')';stat('Sending in '+n+'s · tap Undo to cancel');
  pend={t:setInterval(()=>{if(!document.body.contains(card)){clearInterval(pend.t);pend=null;api('mailDraft',g).catch(()=>{});island('info','Send cancelled','Saved to Drafts');loadBox(true);return}
   n--;const b=$('#mxS');if(n>0){if(b)b.innerHTML='Undo ('+n+')';stat('Sending in '+n+'s · tap Undo to cancel');return}
   clearInterval(pend.t);pend=null;if(b)b.innerHTML=I.send+' Send';stat('');doSend(g)},1000)};
  };
 $('#mxS').onclick=send;card.onkeydown=e=>{if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();send()}}}

/* ── manage addresses (admin) ── */
const polTxt=b=>b.rp==='closed'?'No replies':b.rp==='timed'?(b.open?'Replies until '+full(b.until):'Reply window ended'):'Accepts replies';
const polSel=(id,b)=>`<select class="mx-sel rp" id="${id}" onchange="this.parentNode.querySelector('.rh').style.display=this.value==='timed'?'':'none'"><option value="open"${(b.rp||'open')==='open'?' selected':''}>Accept replies</option><option value="closed"${b.rp==='closed'?' selected':''}>No replies</option><option value="timed"${b.rp==='timed'?' selected':''}>Replies for a set time</option></select><select class="mx-sel rh" style="${b.rp==='timed'?'':'display:none'}"><option value="1">1 hour</option><option value="24" selected>1 day</option><option value="72">3 days</option><option value="168">7 days</option><option value="720">30 days</option></select>`;
function mxManage(){
 const rows=MS.boxes.map((b,i)=>`<div class="mx-mr"><div style="flex:1;min-width:0"><b style="word-break:break-all">${esc(b.h)}@${esc(MS.domain)}</b>${i===0?' <span class="chip">PRIMARY</span>':''}<span class="mx-pol ${b.open===false?'n':'y'}">● ${esc(polTxt(b))}</span><input data-h="${esc(b.h)}" value="${esc(b.n||'')}" placeholder="Display name (e.g. ASAX Support)" maxlength="50"><div class="mx-rpw">${polSel('',b)}<button class="btn mini" onclick="mxPolicy('${esc(b.h)}',this)">Save replies</button></div></div><button class="btn mini" onclick="mxRename('${esc(b.h)}',this)">Save name</button>${i?`<button class="btn mini danger" onclick="mxRemove('${esc(b.h)}')">Remove</button>`:''}</div>`).join('');
 const m=modal(`<h2>Your addresses</h2><p class="sub">${MS.boxes.length} of ${MS.max} used. Mail to any of these arrives in your one inbox.</p>${rows}
 ${MS.boxes.length<MS.max?`<h3 style="margin-top:22px;font-size:15px">Add an address</h3><label>Address</label><div class="mx-claim"><input id="mxNh" maxlength="24" placeholder="support" autocomplete="off" oninput="this.value=this.value.toLowerCase().replace(/[^a-z0-9._-]/g,'')"><span>@${esc(MS.domain)}</span></div><label>Display name</label><input id="mxNn" maxlength="50" placeholder="ASAX Support"><label>Replies</label><div class="mx-rpw" id="mxNr">${polSel('mxNrs',{})}</div><button class="btn primary block" id="mxNa" onclick="mxAdd()">Add address</button>`:''}
 <button class="btn ghost block" style="margin-top:12px" onclick="closeModal()">Done</button>`);m.querySelector('.card').classList.add('mx-comp')}
async function mxBoxOp(p,msg){try{const r=await api('mailBox',p);applyState(r);ok(msg);paint();return true}catch(e){bad(e.message);return false}}
async function mxAdd(){const h=($('#mxNh').value||'').trim(),n=($('#mxNn').value||'').trim(),w=$('#mxNr');if(!h)return bad('Enter an address');
 if(await mxBoxOp({op:'add',h,name:n,rp:w.querySelector('.rp').value,hours:w.querySelector('.rh').value},h+'@'+MS.domain+' added')){closeModal();mxManage()}}
async function mxPolicy(h,b){const w=b.closest('.mx-rpw');if(await mxBoxOp({op:'reply',h,rp:w.querySelector('.rp').value,hours:w.querySelector('.rh').value},'Reply setting saved')){closeModal();mxManage()}}
async function mxRename(h,b){const v=b.closest('.mx-mr').querySelector('input').value;await mxBoxOp({op:'name',h,name:v},'Name saved')}
async function mxRemove(h){if(!confirm('Remove '+h+'@'+MS.domain+'? Its messages stay in your inbox.'))return;if(await mxBoxOp({op:'del',h},'Address removed')){closeModal();mxManage()}}
Object.assign(window,{mxRetry,mxSearch,mxBox,mxAddr,mxBack,mxClaim,mxOpen,mxReload,mxDo,mxEmpty,mxReply,mxCompose,mxDl,mxView,mxManage,mxAdd,mxPolicy,mxRename,mxRemove,mxChk,mxAll,mxBulk,mxFilter,mxStar,mxFwd,mxPrint,mxSrc,mxEml,mxDet,mxRefresh,mxNav,mxRail,mxLc,mxMode,mxFull,mxFit,mxImg,mxUnsub,mxCopy,mxReadAll});

/* ── keyboard shortcuts: c compose · r reply · f forward · j/k next/prev · s star · u unread · # trash · / search · esc close ── */
document.addEventListener('keydown',e=>{
 try{if(!allowed()||curView()!=='mail'||!MS.handle||e.ctrlKey||e.metaKey||e.altKey)return;
  const t=e.target,tag=t&&t.tagName;if(tag==='INPUT'||tag==='TEXTAREA'||tag==='SELECT'||(t&&t.isContentEditable))return;
  const md=document.querySelector('.modal');if(md&&md.getClientRects().length)return;
  const k=e.key;
  if(k==='c'){e.preventDefault();mxCompose()}
  else if(k==='/'){const q=$('#mxq');if(q){e.preventDefault();q.focus()}}
  else if(k==='j'){mxNav(1)}else if(k==='k'){mxNav(-1)}
  else if(k==='Escape'){if(MS.sel)mxBack()}
  else if(MS.cur){if(k==='r')mxReply();else if(k==='f')mxFwd();else if(k==='s')mxDo(MS.cur.star?'unstar':'star');else if(k==='u'&&MS.cur.box==='in')mxDo('unread');else if(k==='#'||k==='Delete')mxDo(MS.cur.trash?'delete':'trash')}
 }catch(x){}});

/* ── wire into the app ── */
const nav=document.getElementById('nav');
if(nav&&!document.getElementById('navMail')){const b=document.createElement('button');b.id='navMail';b.dataset.v='mail';b.className='hide';b.innerHTML='Mail<em class="hide">0</em>';b.onclick=()=>go('mail');nav.insertBefore(b,nav.querySelector('[data-v=settings]'))}
try{ACT.mail_sent=['Mail sent'];ACT.mail_claimed=['ASAX address changed',1]}catch(e){}
const _ns=navSync;navSync=function(){_ns();navBadge();try{fitNav()}catch(e){}};
let _rz;window.addEventListener('resize',()=>{clearTimeout(_rz);_rz=setTimeout(()=>document.querySelectorAll('.mx-fr').forEach(mxFit),150)});
const _vw=view;view=function(v){_vw(v);if(v==='mail')enter()};

/* ── live updates, merge, snooze, sound, help ── */
MS.nw={};MS.pill=0;MS.paused=false;MS.snd=LSget('asaxMailSnd',1)!==0;MS.lastOk=0;
function mxIngest(nw){const old=MS.items,first=!old.length,oi={},ids={};old.forEach(i=>oi[i.id]=1);nw.forEach(i=>ids[i.id]=1);
 const fresh=first?[]:nw.filter(i=>!oi[i.id]&&i.box==='in'&&!i.read);
 let keep=[];if(nw.length>=30){const mn=Math.min.apply(null,nw.map(i=>i.at));keep=old.filter(i=>!ids[i.id]&&i.at<mn)}
 MS.items=nw.concat(keep).sort((a,b)=>b.at-a.at);
 if(fresh.length){fresh.forEach(i=>{MS.nw[i.id]=1});setTimeout(()=>{fresh.forEach(i=>{delete MS.nw[i.id]});paint()},6000);
  const ls=document.querySelector('.mx-ls');if(ls&&ls.scrollTop>60)MS.pill+=fresh.length;if(MS.snd)chime()}}
function chime(){try{const A=window.AudioContext||window.webkitAudioContext,c=new A(),t=c.currentTime;[[880,0],[1320,.12]].forEach(x=>{const o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.value=x[0];g.gain.setValueAtTime(0,t+x[1]);g.gain.linearRampToValueAtTime(.08,t+x[1]+.02);g.gain.exponentialRampToValueAtTime(.001,t+x[1]+.4);o.connect(g);g.connect(c.destination);o.start(t+x[1]);o.stop(t+x[1]+.45)});setTimeout(()=>c.close(),900)}catch(e){}}
function liveTxt(){if(MS.paused)return 'Paused';if(!MS.lastOk)return 'Live';const s=Math.max(0,Math.round((Date.now()-MS.lastOk)/1000));return 'Live · '+(s<5?'just now':s<60?s+'s ago':Math.floor(s/60)+'m ago')}
function liveBar(){return `<div class="mx-lvw"><button class="mx-lv${MS.paused?' off':''}" onclick="mxLive()" title="Auto-refresh every few seconds. Click to ${MS.paused?'resume':'pause'}"><i></i><span id="mxLvT">${liveTxt()}</span></button><button class="mx-lv" onclick="mxSnd()" title="Play a chime for new mail">${MS.snd?'Sound on':'Sound off'}</button><button class="mx-lv" onclick="mxHelp()" title="Keyboard shortcuts">?</button></div>`}
function mxLive(){MS.paused=!MS.paused;if(!MS.paused)mxPoll(true);paint()}
function mxSnd(){MS.snd=!MS.snd;LSset('asaxMailSnd',MS.snd?1:0);if(MS.snd)chime();paint()}
function mxTop(){MS.pill=0;const ls=document.querySelector('.mx-ls');if(ls)ls.scrollTo({top:0,behavior:'smooth'});paint()}
let polling=false;
async function mxPoll(force){if(polling||(!force&&(document.hidden||MS.paused))||!TOKEN||!ME||!allowed()||curView()!=='mail'||!MS.handle||MS.bl)return;polling=true;try{await loadBox(true)}finally{polling=false}}
setInterval(mxPoll,6000);
setInterval(()=>{const e=document.getElementById('mxLvT');if(e){const t=liveTxt();if(e.textContent!==t)e.textContent=t}
 const sn=snzMap(),now=Date.now();let back=0;Object.keys(sn).forEach(k=>{if(sn[k]<=now){delete sn[k];back++}});if(back){LSset('asaxMailSnz',sn);island('info','Snoozed mail is back',back+' message'+(back>1?'s':'')+' returned to your inbox');if(MS.f==='snz'&&!Object.keys(sn).length)MS.f='all';paint()}},1000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)mxPoll(true)});window.addEventListener('focus',()=>mxPoll(true));
document.addEventListener('scroll',()=>{},{passive:true});
document.addEventListener('scroll',e=>{if(MS.pill&&e.target&&e.target.classList&&e.target.classList.contains('mx-ls')&&e.target.scrollTop<40){MS.pill=0;paint()}},true);
function mxSnooze(){const c=MS.cur;if(!c)return;const d=new Date(),at=(h,days)=>{const x=new Date();x.setDate(x.getDate()+days);x.setHours(h,0,0,0);return x.getTime()},mon=(8-d.getDay()+7)%7||7;
 const O=[['In 1 hour',Date.now()+36e5],['This evening',at(18,0)>Date.now()?at(18,0):at(18,1)],['Tomorrow morning',at(8,1)],['Next week',at(8,mon)]];
 const m=modal('<h2>Snooze</h2><p class="sub">Hide this message and bring it back to the top of your inbox.</p><div class="mx-sz">'+O.map((o,i)=>'<button data-i="'+i+'">'+o[0]+'<span>'+new Date(o[1]).toLocaleString(undefined,{weekday:'short',hour:'2-digit',minute:'2-digit'})+'</span></button>').join('')+'</div><button class="btn ghost block" style="margin-top:0" onclick="closeModal()">Cancel</button>');
 m.querySelectorAll('.mx-sz button').forEach(b=>b.onclick=()=>{const sn=snzMap();sn[c.id]=O[+b.dataset.i][1];LSset('asaxMailSnz',sn);closeModal();ok('Snoozed','Back '+new Date(sn[c.id]).toLocaleString(undefined,{weekday:'short',hour:'2-digit',minute:'2-digit'}));mxBack()})}
function mxHelp(){modal('<h2>Keyboard shortcuts</h2><div class="mx-sc">'+[['c','Compose'],['/','Search'],['j / k','Next / previous message'],['r','Reply'],['f','Forward'],['s','Star'],['u','Mark unread'],['z','Snooze'],['#','Trash'],['Esc','Close message'],['?','This help']].map(x=>'<kbd>'+x[0]+'</kbd><span>'+x[1]+'</span>').join('')+'</div><button class="btn primary block" style="margin-top:8px" onclick="closeModal()">Done</button>')}
document.addEventListener('keydown',e=>{try{if(!allowed()||curView()!=='mail'||!MS.handle||e.ctrlKey||e.metaKey||e.altKey)return;const t=e.target,g=t&&t.tagName;if(g==='INPUT'||g==='TEXTAREA'||g==='SELECT'||(t&&t.isContentEditable)||document.querySelector('.modal'))return;
 if(e.key==='?'){e.preventDefault();mxHelp()}else if(e.key==='z'&&MS.cur&&MS.cur.box==='in'){e.preventDefault();mxSnooze()}}catch(x){}});
Object.assign(window,{mxLive,mxSnd,mxTop,mxSnooze,mxHelp});
setInterval(()=>{if(document.hidden||!TOKEN||!ME||!allowed())return;if(curView()==='mail'&&MS.handle)loadBox(true);else loadState()},60000);
})();
