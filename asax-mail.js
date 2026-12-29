/* ASAX MAIL v4.0 · any-format attachments (up to 10) · professional mail client: folders, bulk actions, delivery & security details, forward, print, .eml, chip recipients, autosave drafts. Visible only when ASAX FINANCE is linked and ASAX PAY is on. */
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
/* v4 */
.mx-cats{display:flex;gap:6px;overflow-x:auto;padding:0 14px 10px;scrollbar-width:none}.mx-cats::-webkit-scrollbar{display:none}
.mx-cats button{flex:none;display:inline-flex;gap:6px;align-items:center;height:28px;padding:0 12px;border-radius:999px;border:1px solid var(--rim);background:transparent;color:var(--text-2);font:500 12px var(--sans);cursor:pointer}
.mx-cats button.on{background:var(--text);color:var(--void);border-color:transparent}.mx-cats em{font:600 10px var(--mono);font-style:normal;padding:0 6px;border-radius:99px;background:var(--rim-hi)}
.mx-vd{display:inline-block;margin-left:8px;padding:1px 8px;border-radius:99px;border:1px solid var(--rim-hi);font:500 10.5px var(--mono);color:var(--text-2)}.mx-vd.ok{color:var(--ok);border-color:color-mix(in srgb,var(--ok) 40%,transparent)}
.mx-pl{cursor:pointer;text-decoration:underline;text-decoration-color:var(--rim-hi);text-underline-offset:3px}
.mx-sr{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:4px 0 14px}.mx-sr span{font:500 10.5px var(--mono);letter-spacing:.12em;text-transform:uppercase;color:var(--text-3)}
.mx-sr button{padding:7px 14px;border-radius:999px;border:1px solid var(--rim-hi);background:transparent;color:var(--text);font:500 13px var(--sans);cursor:pointer;transition:.2s}.mx-sr button:hover{background:var(--rim)}
.mx-lockc{display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center;padding:30px 16px;border:1px dashed var(--rim-hi);border-radius:16px;margin:10px 0}.mx-lockc span{color:var(--text-3);font-size:13px;max-width:340px}
.mx-lki svg{width:34px;height:34px;color:var(--ok)}.mx-lkr{display:flex;gap:8px;margin-top:8px;width:min(340px,100%)}
.mx-lkb{padding:14px;border-radius:14px;border:1px solid var(--rim);background:var(--surface-2);margin:14px 0}.mx-lkb b{font-size:18px;display:block}.mx-lkb code{display:block;margin-top:6px;font:12px var(--mono);color:var(--text-3);word-break:break-all}
.mx-opt{display:flex;gap:10px;flex-wrap:wrap;align-items:center;padding:10px 0 0}.mx-opt[hidden]{display:none}.mx-opt label{display:flex;align-items:center;gap:6px;margin:0;font:500 12.5px var(--sans);letter-spacing:0;text-transform:none;color:var(--text-2)}
.mx-opt select,.mx-opt input{width:auto;padding:6px 10px;font-size:12.5px;border-radius:10px}.mx-opt input#xP{width:120px}.mx-opn{font-size:12px;color:var(--text-3);padding-top:6px}.mx-opn:empty{display:none}
.mx-ctop{display:flex;gap:14px;align-items:center;margin-bottom:16px}.mx-cs{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:14px}.mx-cs div{padding:10px;border-radius:12px;border:1px solid var(--rim);text-align:center}.mx-cs b{display:block;font-size:17px}.mx-cs span{font:500 10px var(--mono);color:var(--text-3);text-transform:uppercase;letter-spacing:.08em}
.mx-sh2{font:500 10.5px var(--mono);letter-spacing:.14em;text-transform:uppercase;color:var(--text-3);margin:16px 0 8px}.mx-sh2 small{text-transform:none;letter-spacing:0}
.mx-cth{display:flex;justify-content:space-between;gap:10px;padding:9px 12px;border-radius:11px;cursor:pointer;font-size:13.5px}.mx-cth:hover{background:var(--rim)}.mx-cth b{font-weight:500;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.mx-cth span{color:var(--text-3);font-size:12px;flex:none}
.mx-rail{display:flex;gap:8px;overflow-x:auto;padding-bottom:6px}.mx-rch{flex:none;width:150px;padding:10px;border-radius:12px;border:1px solid var(--rim);cursor:pointer;display:flex;flex-direction:column;gap:3px}.mx-rch b{font-weight:500;font-size:12.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.mx-rch span{font-size:11px;color:var(--text-3)}
.mx-pcl{max-height:50vh;overflow:auto}.mx-pci{display:flex;justify-content:space-between;align-items:center;padding:10px 12px;border-radius:11px;cursor:pointer;font-size:14px;color:var(--text-2)}.mx-pci.on{background:var(--rim);color:var(--text)}.mx-pci kbd{font:500 11px var(--mono);padding:1px 7px;border-radius:6px;border:1px solid var(--rim-hi)}
.mx-x{display:inline-grid;place-items:center;padding:0}.mx-x svg{width:15px;height:15px}.mx-rcp button svg,.mx-fc button svg{width:11px;height:11px}
.mx-dot{display:inline-block;width:7px;height:7px;border-radius:50%;background:currentColor;margin-right:6px;vertical-align:1px}
.mx-opt label svg,.mx-opt .btn svg,.mx-vd svg,.mx-newp svg,.mx-mg svg,.mx-tg svg{width:13px;height:13px;vertical-align:-2px;margin-right:2px}.mx-vd svg{margin-right:3px}.mx-note svg{width:16px;height:16px;vertical-align:-3px}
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
I.lock=S('<rect x="4" y="11" width="16" height="10" rx="3"/><path d="M8 11V8a4 4 0 018 0v3"/>');I.gear=S('<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/>');I.hour=S('<path d="M7 3h10M7 21h10M8 3v3l4 4-4 4v3M16 3v3l-4 4 4 4v3"/>');I.clock=S('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>');I.x=S('<path d="M6 6l12 12M18 6L6 18"/>');
const BOXES=[['in','Inbox','inbox'],['star','Starred','star'],['out','Sent','send'],['draft','Drafts','file'],['trash','Trash','trash']];
const MS={ready:false,locked:false,err:'',handle:'',address:'',domain:'mail.asax.co.ke',admin:false,max:1,boxes:[],by:{},unread:0,counts:{},box:'in',addr:'',items:[],bl:false,hl:0,sel:null,cur:null,q:'',blobs:{},th:{},chk:{},f:'all',det:false,spin:false,fullb:{},mode:'html',railU:undefined,lc:false,fh:{},imgOk:{}};

const allowed=()=>{try{return !!(ME&&TOKEN&&finLinked()&&payOn())}catch(e){return false}};
const ini2=s=>{const t=(s||'?').replace(/[<>"]/g,'').split(/[\s@.]+/).filter(Boolean);return ((t[0]||'?')[0]+(t[1]?t[1][0]:'')).toUpperCase()};
const peer=s=>{const m=/^(.*?)\s*<([^>]+)>\s*$/.exec(s||'');return m?{name:m[1].replace(/^"|"$/g,'').trim(),addr:m[2]}:{name:'',addr:(s||'').trim()}};
const tm=t=>{const d=new Date(t),n=new Date();return d.toDateString()===n.toDateString()?d.toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}):d.toLocaleDateString(undefined,{day:'numeric',month:'short'})};
const who=i=>{if(i.box==='out'||i.box==='draft')return 'To: '+(i.peer||'(no recipient)');const p=peer(i.peer);return p.name||p.addr||'Unknown'};
const qFn=q=>{const T=String(q||'').toLowerCase().split(/\s+/).filter(Boolean);if(!T.length)return null;
 return i=>T.every(t=>{const m=/^(from|to|subject|has|is|after|before|cat):(.*)$/.exec(t);
  if(!m)return ((i.peer||'')+' '+i.subject+' '+(i.preview||'')+' '+(i.addr||'')).toLowerCase().includes(t);
  const v=m[2];if(!v)return true;
  if(m[1]==='from')return i.box==='in'&&(i.peer||'').toLowerCase().includes(v);
  if(m[1]==='to')return i.box!=='in'?(i.peer||'').toLowerCase().includes(v):((i.addr||'')+'@'+MS.domain).toLowerCase().includes(v);
  if(m[1]==='subject')return (i.subject||'').toLowerCase().includes(v);
  if(m[1]==='has')return /^(file|attach|att)/.test(v)?!!i.na:true;
  if(m[1]==='after'||m[1]==='before'){const d=mxDate(v);if(d==null)return true;return m[1]==='after'?i.at>=d:i.at<d+864e5}
  if(m[1]==='cat')return catOf(i).slice(0,3)===v.slice(0,3);
  return v==='unread'?(!i.read&&i.box==='in'):v==='read'?!!i.read:/^star/.test(v)?!!i.star:true})};
const snzMap=()=>LSget('asaxMailSnz',{});let vis=()=>{const qf=qFn(MS.q),sn=snzMap(),now=Date.now();return MS.items.filter(i=>(MS.f==='snz'?sn[i.id]>now:!(MS.box==='in'&&sn[i.id]>now))&&(!qf||qf(i))&&(!MS.cat||MS.box!=='in'||catOf(i)===MS.cat)&&!(MS.box==='in'&&!MS.addr&&mxMuted(i.addr))&&(MS.f==='all'||MS.f==='snz'||(MS.f==='unread'&&!i.read&&i.box==='in')||(MS.f==='star'&&i.star)||(MS.f==='att'&&i.na)))};
const cnt=b=>b==='in'?MS.unread:(MS.counts[b]||0);
const fmt=n=>!n?'':n<1024?n+' B':n<1048576?Math.round(n/1024)+' KB':(n/1048576).toFixed(1)+' MB';
const ext=n=>((/\.([a-z0-9]{1,5})$/i.exec(n||'')||[])[1]||'FILE').toUpperCase();
const isImg=t=>/^image\/(png|jpe?g|gif|webp)$/i.test(t||'');
const link=s=>esc(s).replace(/(https?:\/\/[^\s<]+[^\s<.,;:!?)\]'"])/g,'<a href="$1" target="_blank" rel="noopener noreferrer">$1</a>');
const hue=s=>{let h=0;String(s||'').split('').forEach(c=>{h=(h*31+c.charCodeAt(0))%360});return h};
const av=(s,sz,from)=>String(from||'').toLowerCase()===('account@'+MS.domain).toLowerCase()?`<div class="mx-av" style="${sz?'width:'+sz+'px;height:'+sz+'px;':''}background:url(/icons/icon-192.png) center/cover"></div>`:`<div class="mx-av" style="${sz?'width:'+sz+'px;height:'+sz+'px;':''}background:linear-gradient(145deg,hsl(${hue(s)} 38% 38%),hsl(${hue(s)} 38% 20%))">${esc(ini2(s))}</div>`;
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
 if(c.html&&MS.mode==='html')return `<iframe class="mx-fr" scrolling="no" data-id="${esc(c.id)}" style="height:${MS.fh[c.id]||120}px" sandbox="allow-same-origin allow-popups allow-popups-to-escape-sandbox" srcdoc="${esc(safeHtml(c.html,imgAllowed(c))+MX_SB)}" onload="mxFit(this)"></iframe>`;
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
function locked(){return `<div class="auth" style="max-width:480px"><div class="card center"><div class="tile" style="margin:0 auto 16px">${ICONS.lock}</div><h1 style="font-size:26px">ASAX MAIL is part of ASAX PAY</h1><p class="sub">Connect <b style="color:var(--text)">ASAX FINANCE</b> and turn on <b style="color:var(--text)">ASAX PAY</b> to unlock your ASAX MAIL mailbox.</p><button class="btn primary block" onclick="go('settings')">Open settings</button><button class="btn ghost block" style="margin-top:10px" onclick="go('systems')">View systems</button></div></div>`}
function claim(){return `<div class="auth" style="max-width:500px"><div class="card center"><div class="tile" style="margin:0 auto 16px">${I.mail}</div><h1 style="font-size:28px">Choose your ASAX MAIL address</h1><p class="sub">This is your permanent email on ASAX MAIL. Pick it carefully.</p>
 <label style="text-align:left">Address</label><div class="mx-claim"><input id="mxH" maxlength="24" placeholder="yourname" autocomplete="off" spellcheck="false" oninput="this.value=this.value.toLowerCase().replace(/[^a-z0-9._-]/g,'')" onkeydown="if(event.key==='Enter')mxClaim()"><span>@${esc(MS.domain)}</span></div>
 <button class="btn primary block" id="mxCb" onclick="mxClaim()">Claim address</button></div></div>`}
function side(){
 const f=BOXES.map(b=>{const n=cnt(b[0]),sh=n&&b[0]!=='star'&&b[0]!=='out';return `<button class="${b[0]===MS.box?'on':''}" data-k="f${b[0]}" title="${b[1]}" onclick="mxBox('${b[0]}')">${I[b[2]]}<span>${b[1]}</span>${sh?`<em>${n}</em>`:''}</button>`}).join('');
 const ad=(MS.boxes.length>1||MS.admin)?`<div class="mx-sh">Addresses</div><div class="mx-ad2"><button class="${!MS.addr?'on':''}" onclick="mxAddr('')"><span>All addresses</span>${MS.unread?`<em>${MS.unread}</em>`:''}</button>${MS.boxes.map(b=>`<button class="${MS.addr===b.h?'on':''}" data-k="b${esc(b.h)}" onclick="mxAddr('${esc(b.h)}')"><span>${esc(b.h)}@${b.open===false?' '+I.lock:''}</span>${MS.by[b.h]?`<em>${MS.by[b.h]}</em>`:''}</button>`).join('')}${MS.admin?`<button class="mx-mg" onclick="mxManage()">${I.gear} Manage addresses</button>`:''}</div>`:'';
 return `<div class="mx-sw"><button onclick="mxRail()" title="Collapse or expand sidebar">${I.pan}</button></div><button class="btn primary" onclick="mxCompose()" title="Compose">${I.pen}<span class="tx"> Compose</span></button><div class="mx-fo">${f}</div>${ad}`}
function ltool(L){const n=Object.keys(MS.chk).length,tr=MS.box==='trash',
 sa=`<span class="mx-ck${n&&n===L.length?' on':''}" onclick="mxAll()" title="Select all">${I.check}</span>`;let r;
 if(n)r=`${sa}<b class="mx-sel2">${n} selected</b><div class="mx-ba">`+(tr?`<button class="btn mini" onclick="mxBulk('restore')">${I.undo} Restore</button><button class="btn mini danger" onclick="mxBulk('delete')">${I.trash} Delete</button>`:`<button class="btn mini" onclick="mxBulk('read')">Read</button><button class="btn mini" onclick="mxBulk('unread')">Unread</button><button class="btn mini" onclick="mxBulk('star')">${I.star}</button><button class="btn mini danger" onclick="mxBulk('trash')">${I.trash}</button>`)+`</div>`;
 else r=`${sa}<div class="mx-fb">${[['all','All'],['unread','Unread'],['star','Starred'],['att','Files']].concat(Object.keys(snzMap()).some(k=>snzMap()[k]>Date.now())?[['snz','Snoozed']]:[]).map(f=>`<button class="${MS.f===f[0]?'on':''}" data-k="fl${f[0]}" onclick="mxFilter('${f[0]}')">${f[1]}</button>`).join('')}</div>${MS.box==='in'&&MS.unread?`<button class="mx-rf" onclick="mxReadAll()" title="Mark all as read">${I.check}</button>`:''}<button class="mx-rf${MS.spin?' mx-spin':''}" onclick="mxRefresh()" title="Refresh">${I.refresh}</button>`;
 return `<div class="mx-q2">${I.search}<input id="mxq" placeholder="Search · from: has:attachment after:2026-12-01 is:unread" value="${esc(MS.q)}" oninput="mxSearch(this.value)" autocomplete="off"></div><div class="mx-tr">${r}</div>`}
function list(v){if(MS.bl&&!v.length)return '<div class="skel" style="margin:14px"></div><div class="skel" style="margin:14px;width:70%"></div><div class="skel" style="margin:14px;width:85%"></div>';
 if(!v.length)return `<div class="empty mxe">${I.mail}${MS.q?'No messages match your search':MS.f!=='all'?'Nothing matches this filter':MS.box==='in'?'Your inbox is empty':'Nothing here'}</div>`;
 const multi=MS.boxes.length>1&&!MS.addr;let last='';
 return v.map(i=>{const g=MS.sort?'Sorted':mxHas('Pins',i.id)?'Pinned':grp(i.at),h=g!==last?`<div class="mx-gh" data-k="g${g}">${g}</div>`:'';last=g;const k=esc(i.id),pe=i.box==='in'?(peer(i.peer).name||peer(i.peer).addr):i.peer;
  return h+`<div class="mx-i${i.id===MS.sel?' on':''}${!i.read&&i.box==='in'?' un':''}${MS.nw&&MS.nw[i.id]?' nw':''}" data-k="${k}" onclick="mxOpen('${k}')"><span class="mx-ck${MS.chk[i.id]?' on':''}" onclick="event.stopPropagation();mxChk('${k}')">${I.check}</span>${av(pe,0,peer(i.peer).addr)}<div class="mx-m"><div class="mx-t"><b>${esc(who(i))}</b><span>${tm(i.at)}</span></div><div class="mx-s">${mxMarks(i)}${esc(i.subject||'(no subject)')}${i.na?`<i class="mx-pc">${I.clip}${i.na}</i>`:''}${multi&&i.addr?`<span class="mx-ad">${esc(i.addr)}@</span>`:''}</div><div class="mx-p">${esc(i.preview||'')}</div></div><button class="mx-sb${i.star?' on':''}" onclick="event.stopPropagation();mxStar('${k}')" title="Star">${I.star}</button></div>`}).join('')}

/* delivery & security details: built only from what ASAX MAIL really knows about the message */
function trail(c,out,rcp,intl,p){
 const dom=MS.domain,mb=(c.addr?c.addr+'@'+dom:MS.address),T=tm(c.at);
 const step=(n,t,d,time)=>`<li class="d"><i>${I.check}</i><div><b>${t}</b><span>${d}</span></div>${time?`<time>${time}</time>`:''}</li>`;
 let s='';
 if(c.box==='draft')s=`<li><i>1</i><div><b>Draft saved</b><span>Not sent yet. Saved privately in your Drafts folder.</span></div><time>${T}</time></li>`;
 else if(out){
  s=step(1,'Composed and authenticated','Written from '+esc(mb)+' in your signed-in ASAX ACCOUNT session.')+step(2,'Screened by Sentinel','Sending passed ASAX CLOUD Sentinel account-protection checks.')
   +`<li class="d"><i>${I.check}</i><div><b>Delivery</b>${rcp.map(a=>{const x=isInt(a);return `<div class="mx-rr"><span>${esc(a)}</span><em class="${x?'y':''}">${x?'Delivered instantly inside ASAX MAIL':'Relayed to external mail server'}</em></div>`}).join('')}</div><time>${T}</time></li>`
   +step(4,'Saved in Sent','A copy is kept in '+esc(mb)+' › Sent.');
 }else if(intl){
  s=step(1,'Composed and authenticated',esc(p.name||p.addr)+' wrote this while signed in to ASAX ACCOUNT.')+step(2,'Screened by Sentinel','The sender passed ASAX CLOUD Sentinel account-protection checks.')
   +step(3,'Delivered instantly','Passed directly between ASAX MAIL mailboxes. It never left ASAX CLOUD.',T)+step(4,'Stored in your mailbox',esc(mb)+' › '+(c.trash?'Trash':'Inbox'));
 }else{
  s=step(1,'Sent from outside ASAX MAIL','Handed over by the sender’s mail provider for '+esc(p.addr||'unknown sender')+'.')+step(2,'Received by the ASAX MAIL gateway','Accepted by ASAX MAIL CLOUD at '+esc(dom)+'.',T)
   +step(3,'Matched to your address','Routed to '+esc(mb)+' and checked it was open to mail.')+step(4,'Stored in your mailbox',esc(mb)+' › '+(c.trash?'Trash':'Inbox'));
 }
 return s}
function details(c,out,rcp,intl,p){
 const dom=MS.domain,mb=c.addr?c.addr+'@'+dom:MS.address,att=c.att||[],tone=c.box==='draft'?'nt':out||intl?'ok':'wn';
 const title=c.box==='draft'?'Draft · not sent':out?'Sent securely':intl?'Verified ASAX MAIL sender':'External sender',
  sub=c.box==='draft'?'This message has not left your mailbox.':out?'Authenticated, screened and delivered through ASAX CLOUD.':intl?'Authenticated inside ASAX CLOUD. Never left the ASAX CLOUD network.':'Arrived through the ASAX MAIL gateway and is not verified by ASAX CLOUD.';
 const sender=out?esc((c.addr||'')+'@'+dom):esc(p.name?p.name+' <'+p.addr+'>':p.addr);
 const kv=[['From',sender],[out?'To':'Delivered to',out?esc(rcp.join(', ')||'(none)'):esc(mb)],['Date',esc(full(c.at))],['Subject',esc(c.subject||'(no subject)')],['Message ID','<span class="mono">&lt;'+esc(c.id)+'@'+esc(dom)+'&gt;</span>'],
  ['Route',c.box==='draft'?'Not sent':out?(rcp.every(isInt)?'Internal · ASAX MAIL to ASAX MAIL':rcp.some(isInt)?'Mixed · internal and external':'External · via ASAX CLOUD mail gateway'):(intl?'Internal · ASAX MAIL to ASAX MAIL':'External · inbound via ASAX CLOUD mail gateway')],
  ['Transport','Encrypted with HTTPS/TLS between your device and ASAX CLOUD'],
  ['Sender check',out||c.box==='draft'?'Sent as you from your authenticated session':intl?'Verified · authenticated ASAX ACCOUNT':'Not verified by ASAX CLOUD · SPF and DKIM results are not stored for this message'],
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
  :intl?`<div class="mx-sec ok">${I.shield}<div><b>Verified ASAX MAIL sender</b>This message was sent from inside ASAX MAIL and never left ASAX CLOUD.</div></div>`
  :`<div class="mx-sec wn">${I.warn}<div><b>External sender</b>This came from outside ASAX MAIL and the sender is not verified. Be careful with links and attachments.</div></div>`;
 return `<div class="card mx-rd"><div class="mx-rt">${tool}</div><div class="mx-rb"><h2>${esc(c.subject||'(no subject)')}</h2>
 <div class="mx-tags">${bl?`<span class="mx-tg">${bl}</span>`:''}${c.box==='draft'?'':out||intl?`<span class="mx-tg ok">${I.shield}${out?'Sent securely':'Verified ASAX MAIL'}</span>`:`<span class="mx-tg wn">${I.warn}External</span>`}${c.star?`<span class="mx-tg wn">${I.star} Starred</span>`:''}${(c.att&&c.att.length)?`<span class="mx-tg">${I.clip}${c.att.length} attachment${c.att.length>1?'s':''}</span>`:''}${hasDesign(c)?`<button class="mx-tg" onclick="mxMode()">${MS.mode==='html'?'View as plain text':'View designed'}</button>`:''}</div>
 <div class="mx-meta">${av(out?c.addr||'me':(p.name||p.addr),44)}<div class="mx-mi"><b>${esc(nm)}</b><span class="ad">&lt;${esc(adr)}&gt;</span><div class="mx-to">to ${esc(out?rcp.join(', ')||'(no recipient)':'me ('+(c.addr?c.addr+'@'+MS.domain:MS.address)+')')}<button onclick="mxDet()">${MS.det?'Hide details':'Show details'}</button></div></div><div class="mx-dt">${esc(full(c.at))}</div></div>
 ${ban}${extras(c,out,intl)}${body}${atts}<div class="mx-act"><button class="btn primary" onclick="${c.box==='draft'?`mxOpen('${esc(c.id)}')`:'mxReply()'}">${I.reply} ${c.box==='draft'?'Edit draft':'Reply'}</button><button class="btn" onclick="mxFwd()">${I.fwd} Forward</button></div>
 <div class="mx-dh" onclick="mxDet()"><span>Delivery &amp; security</span><button>${MS.det?'Hide':'Show'}</button></div><div class="mx-acc${MS.det?' open':''}"><div>${details(c,out,rcp,intl,p)}</div></div></div></div>`}
function RMail(){
 const H=`<div class="sechead mx-hd"><div><span class="mono">ASAX MAIL</span><h1 style="margin-top:6px">Mail</h1><p class="sub">${MS.address?esc(MS.address):'Your ASAX MAIL address, sent securely from ASAX CLOUD.'}</p>${MS.handle&&!MS.locked&&allowed()?liveBar():''}</div>${MS.handle&&!MS.locked&&allowed()?`<button class="btn primary mx-hc" onclick="mxCompose()">${I.pen} Compose</button>`:''}</div>`;
 if(!allowed()||MS.locked)return H+locked();
 if(!MS.ready)return H+'<div class="card"><div class="skel"></div></div>';
 if(MS.err&&!MS.handle)return H+`<div class="card center"><p class="sub">${esc(MS.err)}</p><button class="btn primary" style="margin-top:14px" onclick="mxRetry()">Try again</button></div>`;
 if(!MS.handle)return H+claim();
 const L=vis();
 return H+`<div class="mx-app${MS.sel?' open':''}${(MS.railU===undefined?!!MS.sel:MS.railU)?' rail':''}${MS.lc&&MS.sel?' lc':''}"><aside class="card mx-side">${side()}</aside><section class="card mx-l">${ltool(L)}${MS.pill?`<button class="mx-newp" onclick="mxTop()">${I.up} ${MS.pill} new</button>`:''}<div class="mx-ls">${list(L)}${MS.box==='trash'&&MS.items.length?`<div style="text-align:center;padding:10px"><button class="link" onclick="mxEmpty()">Empty trash</button><div class="mono" style="margin-top:6px">Deleted after 30 days</div></div>`:''}</div></section><div class="mx-r">${reader()}</div></div>`}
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
 w.document.write('<!doctype html><title>'+esc(c.subject||'Message')+'</title><style>body{font:14px/1.6 Arial,sans-serif;max-width:720px;margin:30px auto;color:#111;padding:0 16px}h1{font-size:21px}.m{color:#444;font-size:13px;border-top:1px solid #ccc;border-bottom:1px solid #ccc;padding:10px 0;margin:14px 0 18px}pre{white-space:pre-wrap;font:inherit}.f{margin-top:34px;color:#888;font-size:12px;border-top:1px solid #ddd;padding-top:8px}</style><h1>'+esc(c.subject||'(no subject)')+'</h1><div class="m"><b>From:</b> '+esc(out?mb:(p.name?p.name+' <'+p.addr+'>':p.addr))+'<br><b>To:</b> '+esc(out?c.peer:mb)+'<br><b>Date:</b> '+esc(full(c.at))+'<br><b>Route:</b> '+((out?String(c.peer).split(/[,;]\s*/).every(isInt):isInt(p.addr))?'Internal ASAX MAIL delivery':'External via ASAX MAIL CLOUD gateway')+'</div><pre>'+esc(c.body||'')+'</pre><div class="f">Printed from ASAX MAIL · ASAX CLOUD</div>');w.document.close();w.focus();setTimeout(()=>{try{w.print()}catch(e){}},300)}

/* ── compose ── */
const rd=f=>new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(String(r.result).split(',')[1]||'');r.onerror=()=>rej(new Error('Could not read '+f.name));r.readAsDataURL(f)});
function compose(o){
 const files=[],rc=[],multi=MS.boxes.length>1,def=o.from&&MS.boxes.some(b=>b.h===o.from)?o.from:(MS.boxes[0]||{}).h;let dirty=false,saving=false;
 const m=modal(`<div class="mx-ch"><div><span class="mono">ASAX MAIL</span><h2>${esc(o.title||'New message')}</h2></div><button class="mx-x" id="mxClose" title="Save and close">${I.x}</button></div>
 <div class="mx-row"><span class="mx-lb2">From</span>${multi?`<select class="mx-sel" id="mxFr">${MS.boxes.map(b=>`<option value="${esc(b.h)}"${b.h===def?' selected':''}>${esc(b.n?b.n+' — ':'')}${esc(b.h)}@${esc(MS.domain)}</option>`).join('')}</select>`:`<span class="mx-fx">${esc(def)}@${esc(MS.domain)}</span>`}</div>
 <div class="mx-row"><span class="mx-lb2">To</span><div class="mx-rc" id="mxRc"><input id="mxTi" list="mxDl" placeholder="Add recipients" autocomplete="off" spellcheck="false"><datalist id="mxDl">${ctList().map(x=>`<option value="${esc(x[0])}">${esc(x[1])}</option>`).join('')}</datalist></div></div>
 <div class="mx-row"><span class="mx-lb2">Subject</span><input id="mxSu" maxlength="150" placeholder="Subject"></div>
 <textarea class="mx-ta" id="mxBo" placeholder="Write your message…"></textarea>
 <div class="mx-fl" id="mxFl"></div><div class="mx-tpl" id="mxTpl" hidden></div><input type="file" id="mxFi" multiple hidden>
 <div class="mx-cf"><button class="btn" id="mxAt">${I.clip} Attach</button><button class="btn" id="mxSg">${I.sig} Signature</button><button class="btn" id="mxTp">${I.file} Templates</button><span class="mx-st2" id="mxSt"></span><button class="btn ghost" id="mxX">Discard</button><button class="btn" id="mxD">Save draft</button><button class="btn primary" id="mxS">${I.send} Send</button></div>`);
 const card=m.querySelector('.card');card.classList.add('mx-comp');
 const from=()=>($('#mxFr')?$('#mxFr').value:def);
 const drawRc=()=>{const box=$('#mxRc'),inp=$('#mxTi');if(!box)return;box.querySelectorAll('.mx-rcp').forEach(n=>n.remove());rc.forEach((a,i)=>{const s=document.createElement('span'),g=okAddr(a);s.className='mx-rcp'+(g?'':' bad')+(g&&isInt(a)?' int':'');s.title=g?(isInt(a)?'ASAX MAIL address · delivered instantly':'External address'):'Not a valid email address';s.innerHTML=esc(a)+'<button title="Remove">'+I.x+'</button>';s.querySelector('button').onclick=()=>{rc.splice(i,1);drawRc();dirty=true};box.insertBefore(s,inp)})};
 const commit=()=>{const inp=$('#mxTi');if(!inp||!inp.value.trim())return;const keep=[];inp.value.split(/[\s,;]+/).forEach(x=>{x=x.replace(/^<|>$/g,'').toLowerCase();if(!x)return;if(okAddr(x)&&(rc.indexOf(x)>=0||rc.length<10)){if(rc.indexOf(x)<0)rc.push(x)}else keep.push(x)});inp.value=keep.join(' ');drawRc();dirty=true};
 const get=()=>{commit();return{id:o.id,from:from(),to:rc.concat((($('#mxTi')||{}).value||'').trim()||[]).join(', '),subject:$('#mxSu').value,body:$('#mxBo').value}};
 const draw=()=>{const box=$('#mxFl');if(!box)return;const tot=files.reduce((s,x)=>s+x.size,0),pc=Math.min(100,Math.round(tot/FT*100));
  box.innerHTML=files.map((f,i)=>`<span class="mx-fc"><b class="mx-k">${kind(f.name)}</b><a data-p="${i}" title="Preview">${esc(f.name)}</a> <small class="mono">${esc(fmt(f.size)||'0 B')}</small><button data-r="${i}" title="Rename">${I.pen}</button><button data-i="${i}" title="Remove">${I.x}</button></span>`).join('')+(files.length?`<div class="mx-meter"><i style="width:${pc}%"></i></div><small class="mono">${files.length}/${FN} files · ${esc(fmt(tot)||'0 B')} of ${esc(fmt(FT))}</small>`:'');
  box.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{files.splice(+b.dataset.i,1);dirty=true;draw()});
  box.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{const f=files[+b.dataset.p];mxShow(f.name,f.data)});
  box.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{const f=files[+b.dataset.r],n=(prompt('Rename file',f.name)||'').replace(/[\\/:*?"<>|]+/g,'_').trim();if(n){f.name=n.slice(0,150);draw()}})};
 const addFiles=async list=>{for(let f of Array.from(list)){if(files.length>=FN){bad('Up to '+FN+' attachments','Use Zip to combine files');break}
  try{if(f.size>FS&&/^image\/(jpeg|png|webp|bmp)$/i.test(f.type))f=await shrink(f);
   const used=files.reduce((s,x)=>s+x.size,0);if(f.size>FS||used+f.size>FT){bad('File too large',f.name+' · '+fmt(FS)+' per file, '+fmt(FT)+' total');continue}
   const data=await rd(f);if(files.some(x=>x.data===data&&x.name===f.name)){bad('Already attached',f.name);continue}
   if(files.length>=FN)break;files.push({name:f.name||'file',type:f.type||mime(f.name),size:f.size,data});dirty=true}catch(x){bad(x.message||'Could not read file')}}draw()};
 (o.to?String(o.to).split(/[,;]\s*/):[]).forEach(x=>{x=x.trim().toLowerCase();if(!x)return;if(!okAddr(x))$('#mxTi').value+=($('#mxTi').value?' ':'')+x;else if(rc.indexOf(x)<0)rc.push(x)});drawRc();
 $('#mxSu').value=o.subject||'';$('#mxBo').value=o.body||'';if(!o.id&&!o.body){const sg=LSget('asaxMailSig','');if(sg){$('#mxBo').value='\n\n'+sg;try{$('#mxBo').setSelectionRange(0,0)}catch(e){}}}
 const ti=$('#mxTi'),bo=$('#mxBo');(rc.length&&!o.focusTo?bo:ti).focus();if(rc.length&&!o.focusTo){try{bo.setSelectionRange(0,0);bo.scrollTop=0}catch(e){}}
 ti.onkeydown=e=>{if(e.key===','||e.key===';'||e.key===' '||e.key==='Enter'){e.preventDefault();commit();if(e.key==='Enter'&&ti.value)bad('Not a valid email address',ti.value)}else if(e.key==='Backspace'&&!ti.value&&rc.length){rc.pop();drawRc();dirty=true}};
 ti.onpaste=()=>setTimeout(commit,0);ti.onblur=commit;ti.oninput=e=>{dirty=true;if(e&&(!e.inputType||e.inputType==='insertReplacementText')&&Array.from($('#mxDl')?.options||[]).some(o=>o.value===ti.value))commit()};
 $('#mxSu').oninput=()=>{dirty=true};bo.oninput=()=>{dirty=true};
 const tp=$('#mxTpl');
 const drawTp=()=>{const L=LSget('asaxMailTpl',[]),hs=!!LSget('asaxMailSig','');tp.innerHTML=`<div class="mx-tph"><b>Quick replies</b><span>Click to insert</span></div><div class="mx-tpc">${L.length?L.map((t,i)=>`<span class="mx-fc"><a href="#" data-i="${i}" class="tpi" style="color:inherit;text-decoration:none">${esc(t.n)}</a><button data-d="${i}" title="Delete">${I.x}</button></span>`).join(''):'<span class="mono" style="font-size:12px">No templates yet</span>'}</div>${mxBuiltinTpl()}<div class="mx-tpa"><button class="btn mini" id="tpS">Save message as template</button><button class="btn mini" id="tpG">Save message as signature</button>${hs?'<button class="btn mini" id="tpX">Clear signature</button>':''}</div>`;
  tp.querySelectorAll('.tpi').forEach(a=>a.onclick=e=>{e.preventDefault();const t=L[+a.dataset.i];if(!t)return;const p0=bo.selectionStart||0;bo.value=bo.value.slice(0,p0)+t.b+bo.value.slice(p0);dirty=true;bo.focus();try{bo.setSelectionRange(p0+t.b.length,p0+t.b.length)}catch(x){}});
  tp.querySelectorAll('.tpb').forEach(a=>a.onclick=e=>{e.preventDefault();const t=mxBT()[+a.dataset.b];if(!t)return;const p0=bo.selectionStart||0;bo.value=bo.value.slice(0,p0)+t.b+bo.value.slice(p0);if(!$('#mxSu').value&&t.s)$('#mxSu').value=t.s;dirty=true;bo.focus()});
   tp.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{L.splice(+b.dataset.d,1);LSset('asaxMailTpl',L);drawTp()});
  $('#tpS').onclick=()=>{const b=bo.value.trim();if(!b)return bad('Write the message first');const n=(prompt('Template name','')||'').trim().slice(0,30);if(!n)return;L.push({n:n,b:b.slice(0,5000)});LSset('asaxMailTpl',L.slice(-20));ok('Template saved');drawTp()};
  $('#tpG').onclick=()=>{const b=bo.value.trim();if(!b)return bad('Type your signature in the message first');LSset('asaxMailSig',b.slice(0,500));ok('Signature saved','Added to every new message');drawTp()};
  const x=$('#tpX');if(x)x.onclick=()=>{LSset('asaxMailSig','');ok('Signature cleared');drawTp()}};
 $('#mxTp').onclick=()=>{tp.hidden=!tp.hidden;if(!tp.hidden)drawTp()};
 $('#mxAt').onclick=()=>$('#mxFi').click();mxKit({card,files,addFiles,draw,bo,touch:()=>{dirty=true}});mxPlus({card,bo,rc,touch:()=>{dirty=true}});mxWrite({card,bo,touch:()=>{dirty=true}});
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
 const send=async()=>{if(pend){clearInterval(pend.t);pend=null;const b0=$('#mxS');if(b0)b0.innerHTML=I.send+' Send';stat('Send cancelled');return}const g=get();if(!g.to.trim())return bad('Add a recipient');if(g.to.split(', ').some(a=>!okAddr(a)))return bad('Fix recipients','Remove or correct the red addresses');
  if(!g.subject.trim()&&!confirm('Send without a subject?'))return;
  if(!files.length&&mxNeedsAtt(g.body)&&!confirm('Your message mentions an attachment, but no file is attached. Send anyway?'))return;
   let n=mxUndo();const b1=$('#mxS');b1.innerHTML='Undo ('+n+')';stat('Sending in '+n+'s · tap Undo to cancel');
  pend={t:setInterval(()=>{if(!document.body.contains(card)){clearInterval(pend.t);pend=null;api('mailDraft',g).catch(()=>{});island('info','Send cancelled','Saved to Drafts');loadBox(true);return}
   n--;const b=$('#mxS');if(n>0){if(b)b.innerHTML='Undo ('+n+')';stat('Sending in '+n+'s · tap Undo to cancel');return}
   clearInterval(pend.t);pend=null;if(b)b.innerHTML=I.send+' Send';stat('');doSend(g)},1000)};
  };
 $('#mxS').onclick=send;mxComposeX({card,get,files:()=>files,stat,close:()=>{clearInterval(timer);closeModal()},o});card.onkeydown=e=>{if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();send()}}}

/* ── manage addresses (admin) ── */
const polTxt=b=>b.rp==='closed'?'No replies':b.rp==='timed'?(b.open?'Replies until '+full(b.until):'Reply window ended'):'Accepts replies';
const polSel=(id,b)=>`<select class="mx-sel rp" id="${id}" onchange="this.parentNode.querySelector('.rh').style.display=this.value==='timed'?'':'none'"><option value="open"${(b.rp||'open')==='open'?' selected':''}>Accept replies</option><option value="closed"${b.rp==='closed'?' selected':''}>No replies</option><option value="timed"${b.rp==='timed'?' selected':''}>Replies for a set time</option></select><select class="mx-sel rh" style="${b.rp==='timed'?'':'display:none'}"><option value="1">1 hour</option><option value="24" selected>1 day</option><option value="72">3 days</option><option value="168">7 days</option><option value="720">30 days</option></select>`;
function mxManage(){
 const rows=MS.boxes.map((b,i)=>`<div class="mx-mr"><div style="flex:1;min-width:0"><b style="word-break:break-all">${esc(b.h)}@${esc(MS.domain)}</b>${i===0?' <span class="chip">PRIMARY</span>':''}<span class="mx-pol ${b.open===false?'n':'y'}"><i class="mx-dot"></i>${esc(polTxt(b))}</span><input data-h="${esc(b.h)}" value="${esc(b.n||'')}" placeholder="Display name (e.g. ASAX CLOUD Support)" maxlength="50"><div class="mx-rpw">${polSel('',b)}<button class="btn mini" onclick="mxPolicy('${esc(b.h)}',this)">Save replies</button></div></div><button class="btn mini" onclick="mxRename('${esc(b.h)}',this)">Save name</button>${i?`<button class="btn mini danger" onclick="mxRemove('${esc(b.h)}')">Remove</button>`:''}</div>`).join('');
 const m=modal(`<h2>Your addresses</h2><p class="sub">${MS.boxes.length} of ${MS.max} used. Mail to any of these arrives in your one inbox.</p>${rows}
 ${MS.boxes.length<MS.max?`<h3 style="margin-top:22px;font-size:15px">Add an address</h3><label>Address</label><div class="mx-claim"><input id="mxNh" maxlength="24" placeholder="support" autocomplete="off" oninput="this.value=this.value.toLowerCase().replace(/[^a-z0-9._-]/g,'')"><span>@${esc(MS.domain)}</span></div><label>Display name</label><input id="mxNn" maxlength="50" placeholder="ASAX CLOUD Support"><label>Replies</label><div class="mx-rpw" id="mxNr">${polSel('mxNrs',{})}</div><button class="btn primary block" id="mxNa" onclick="mxAdd()">Add address</button>`:''}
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
try{ACT.mail_sent=['Mail sent'];ACT.mail_claimed=['ASAX MAIL address changed',1]}catch(e){}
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
addEventListener('asax-push',e=>{if(e.detail&&e.detail.kind==='mail')mxPoll(true)});
setInterval(()=>{const e=document.getElementById('mxLvT');if(e){const t=liveTxt();if(e.textContent!==t)e.textContent=t}
 const sn=snzMap(),now=Date.now();let back=0;Object.keys(sn).forEach(k=>{if(sn[k]<=now){delete sn[k];back++}});if(back){LSset('asaxMailSnz',sn);island('info','Snoozed mail is back',back+' message'+(back>1?'s':'')+' returned to your inbox');if(MS.f==='snz'&&!Object.keys(sn).length)MS.f='all';paint()}},1000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)mxPoll(true)});window.addEventListener('focus',()=>mxPoll(true));
document.addEventListener('scroll',()=>{},{passive:true});
document.addEventListener('scroll',e=>{if(MS.pill&&e.target&&e.target.classList&&e.target.classList.contains('mx-ls')&&e.target.scrollTop<40){MS.pill=0;paint()}},true);
function mxSnooze(){const c=MS.cur;if(!c)return;const d=new Date(),at=(h,days)=>{const x=new Date();x.setDate(x.getDate()+days);x.setHours(h,0,0,0);return x.getTime()},mon=(8-d.getDay()+7)%7||7;
 const O=[['In 1 hour',Date.now()+36e5],['This evening',at(18,0)>Date.now()?at(18,0):at(18,1)],['Tomorrow morning',at(8,1)],['Next week',at(8,mon)]];
 const m=modal('<h2>Snooze</h2><p class="sub">Hide this message and bring it back to the top of your inbox.</p><div class="mx-sz">'+O.map((o,i)=>'<button data-i="'+i+'">'+o[0]+'<span>'+new Date(o[1]).toLocaleString(undefined,{weekday:'short',hour:'2-digit',minute:'2-digit'})+'</span></button>').join('')+'</div><button class="btn ghost block" style="margin-top:0" onclick="closeModal()">Cancel</button>');
 m.querySelectorAll('.mx-sz button').forEach(b=>b.onclick=()=>{const sn=snzMap();sn[c.id]=O[+b.dataset.i][1];LSset('asaxMailSnz',sn);closeModal();ok('Snoozed','Back '+new Date(sn[c.id]).toLocaleString(undefined,{weekday:'short',hour:'2-digit',minute:'2-digit'}));mxBack()})}
function mxHelp(){modal('<h2>Keyboard shortcuts</h2><div class="mx-sc">'+[['c','Compose'],['/','Search'],['j / k','Next / previous message'],['r','Reply'],['f','Forward'],['s','Star'],['u','Mark unread'],['z','Snooze'],['#','Trash'],['Esc','Close message'],[':','Command palette'],['?','This help']].map(x=>'<kbd>'+x[0]+'</kbd><span>'+x[1]+'</span>').join('')+'</div><button class="btn primary block" style="margin-top:8px" onclick="closeModal()">Done</button>')}
document.addEventListener('keydown',e=>{try{if(!allowed()||curView()!=='mail'||!MS.handle||e.ctrlKey||e.metaKey||e.altKey)return;const t=e.target,g=t&&t.tagName;if(g==='INPUT'||g==='TEXTAREA'||g==='SELECT'||(t&&t.isContentEditable)||document.querySelector('.modal'))return;
 if(e.key==='?'){e.preventDefault();mxHelp()}else if(e.key==='z'&&MS.cur&&MS.cur.box==='in'){e.preventDefault();mxSnooze()}}catch(x){}});
Object.assign(window,{mxLive,mxSnd,mxTop,mxSnooze,mxHelp});
/* ═════ v4: privacy, triage, composer ═════ */
const CX={exp:0,pw:'',undo:0},SCH_K='asaxMailSched';
MS.dec={};MS.cat='';
const J=(k,d)=>LSget(k,d);
const mxMuted=a=>!!a&&!!J('asaxMailMute',{})[a];
const REVK='asaxMailRev';
function mxDate(v){v=String(v||'').trim();if(v==='today'){const d=new Date();return new Date(d.getFullYear(),d.getMonth(),d.getDate()).getTime()}
 if(v==='yesterday')return mxDate('today')-864e5;let m=/^(\d+)([dwm])$/.exec(v);if(m)return mxDate('today')-(+m[1])*({d:1,w:7,m:30}[m[2]])*864e5;
 m=/^(\d{4})[-\/](\d{1,2})[-\/](\d{1,2})$/.exec(v);if(m)return new Date(+m[1],+m[2]-1,+m[3]).getTime();return null}
function catOf(i){const t=((i.peer||'')+' '+(i.subject||'')+' '+(i.preview||'')).toLowerCase();
 if(/security alert|verification code|one-time|\botp\b|sign[- ]?in|new device|password|login attempt|\balert\b|\bcode\b/.test(t))return 'alerts';
 if(/receipt|invoice|order #|your order|payment|paid|mpesa|m-pesa|statement|subscription|billing/.test(t))return 'receipts';
 if(/unsubscribe|newsletter|% off|\bsale\b|\boffer\b|\bdeal\b|discount|promo|webinar|digest|no-?reply@/.test(t))return 'promos';
 return 'primary'}
const CATS=[['','All'],['primary','Primary'],['receipts','Receipts'],['promos','Promotions'],['alerts','Alerts']];
function mxCat(c){MS.cat=c;MS.chk={};paint()}
const _lt=ltool;ltool=function(L){let h=_lt(L);if(MS.box==='in'&&!Object.keys(MS.chk).length){const n={};MS.items.forEach(i=>{if(i.box==='in'&&!i.read){const c=catOf(i);n[c]=(n[c]||0)+1}});
 h+='<div class="mx-cats">'+CATS.map(c=>'<button data-k="ct'+c[0]+'" class="'+(MS.cat===c[0]?'on':'')+'" onclick="mxCat(\''+c[0]+'\')">'+c[1]+(c[0]&&n[c[0]]?'<em>'+n[c[0]]+'</em>':'')+'</button>').join('')+'</div>'}return h};
const _side=side;side=function(){const sc=J(SCH_K,[]).length,al=MS.boxes.length>1?MS.boxes.length-1:0;
 return _side()+'<div class="mx-sh">Tools</div><div class="mx-ad2"><button onclick="mxAliases()" title="Disposable aliases"><span>Disposable aliases</span>'+(al?'<em>'+al+'</em>':'')+'</button><button onclick="mxSched()" title="Scheduled messages"><span>Scheduled</span>'+(sc?'<em>'+sc+'</em>':'')+'</button><button onclick="mxPal()" title="Command palette (:)"><span>Commands</span></button></div>'};

/* crypto: passcode-locked messages */
const b64=u=>{let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return btoa(s)};
const unb64=t=>Uint8Array.from(atob(t),c=>c.charCodeAt(0));
async function kdf(pw,salt){const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(pw),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:150000,hash:'SHA-256'},k,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
async function lockText(txt,pw){const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12)),key=await kdf(pw,salt),ct=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},key,new TextEncoder().encode(txt))),all=new Uint8Array(28+ct.length);all.set(salt,0);all.set(iv,16);all.set(ct,28);
 return 'This message is locked with a passcode.\nOpen it in ASAX MAIL and enter the passcode the sender gave you.\n\n-----BEGIN ASAX LOCKED-----\n'+b64(all).replace(/(.{64})/g,'$1\n')+'\n-----END ASAX LOCKED-----'}
async function unlockText(blk,pw){const a=unb64(blk.replace(/\s+/g,'')),key=await kdf(pw,a.slice(0,16));return new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:a.slice(16,28)},key,a.slice(28)))}
const LK=/-----BEGIN ASAX LOCKED-----([\s\S]*?)-----END ASAX LOCKED-----/,EXR=/\n*\[asax:exp=(\d+)\]/;
function mxMeta(c){const b=String(c.body||''),e=EXR.exec(b),l=LK.exec(b);return{exp:e?+e[1]:0,lock:l?l[1]:''}}
const rev=()=>J(REVK,[]);
function leftTxt(ms){const m=Math.round(ms/6e4);return m<1?'in under a minute':m<60?'in '+m+' min':m<1440?'in '+Math.round(m/60)+' h':'in '+Math.round(m/1440)+' d'}
async function mxUnlock(){const c=MS.cur;if(!c)return;const pw=($('#mxLk')||{}).value||'';if(!pw)return bad('Enter the passcode');const m=mxMeta(c);
 try{MS.dec[c.id]=await unlockText(m.lock,pw);ok('Unlocked','Decrypted on this device only');paint()}catch(e){bad('Wrong passcode','Check it with the sender')}}
const _bh=bodyHtml;bodyHtml=function(c){if(c.body==null)return _bh(c);const m=mxMeta(c);let pre='';
 if(m.exp){const left=m.exp-Date.now();if(left<=0||rev().indexOf(c.id)>=0)return '<div class="mx-note" style="text-align:center"><b>'+I.hour+' This message has expired</b><br>The sender set it to self-destruct. Its content is no longer shown.</div>';
  const out=c.box==='out';pre+=`<div class="mx-sec wn">${I.warn}<div><b>Self-destructing message</b>Disappears ${leftTxt(left)} (${esc(new Date(m.exp).toLocaleString())}).${out?` <button class="link" onclick="mxExpireNow('${esc(c.id)}')">Expire now on this device</button>`:''}</div></div>`}
 let c2=Object.assign({},c,{body:String(c.body).replace(EXR,'').replace(/\s+$/,'')});
 if(m.lock){if(MS.dec[c.id]==null)return pre+`<div class="mx-lockc"><div class="mx-lki">${I.shield}</div><b>Locked message</b><span>Enter the passcode from the sender to read it. Decryption happens only on this device.</span><div class="mx-lkr"><input id="mxLk" type="password" placeholder="Passcode" autocomplete="off" onkeydown="if(event.key==='Enter')mxUnlock()"><button class="btn primary" onclick="mxUnlock()">Unlock</button></div></div>`;
  c2.body=MS.dec[c.id];c2.html='';pre+=`<div class="mx-sec ok">${I.shield}<div><b>Unlocked with your passcode</b>Decrypted on this device. Attachments are not encrypted.</div></div>`}
 const t=mxTrackers(c2);if(t.px||t.links)pre+=`<div class="mx-sec ok">${I.shield}<div><b>Privacy protection</b>${t.px?t.px+' tracking pixel'+(t.px>1?'s':'')+' blocked. ':''}${t.links?t.links+' link'+(t.links>1?'s':'')+' cleaned of tracking tags.':''}</div></div>`;
 return pre+_bh(c2)};
function mxExpireNow(id){const r=rev();if(r.indexOf(id)<0)r.push(id);LSset(REVK,r.slice(-300));ok('Expired','Hidden on this device');paint()}

/* tracker & link hygiene */
const TRK=/(track|pixel|beacon|\bopen\b|\/o\/|\/e\/|\.gif\?|click\.|list-manage\.com|sendgrid\.net\/wf|mailchimp|doubleclick|google-analytics|mandrillapp|mailgun|hubspot|customer\.io|mixpanel|segment\.io)/i,TQ=/^(utm_\w+|fbclid|gclid|dclid|mc_cid|mc_eid|_hsenc|_hsmi|mkt_tok|igshid|ref_src|yclid|msclkid|vero_id|oly_\w+)$/i;
const isPx=t=>/(width|height)\s*=\s*["']?\s*[01](px)?\s*["'\s>\/]/i.test(t)||/(width|height)\s*:\s*[01]px/i.test(t)||/display\s*:\s*none/i.test(t)||(TRK.test((/src\s*=\s*["']?([^"'\s>]+)/i.exec(t)||[])[1]||'')&&!/(width|height)\s*=\s*["']?\d{3,}/i.test(t));
function cleanUrl(u){try{const x=new URL(u);let ch=0;Array.from(x.searchParams.keys()).forEach(k=>{if(TQ.test(k)){x.searchParams.delete(k);ch++}});return{url:ch?x.toString():u,ch}}catch(e){return{url:u,ch:0}}}
function mxTrackers(c){let px=0,links=0;const h=String(c.html||'');if(!h)return{px,links};(h.match(/<img\b[^>]*>/gi)||[]).forEach(t=>{if(isPx(t))px++});(h.match(/href\s*=\s*["'][^"']+["']/gi)||[]).forEach(a=>{const u=a.replace(/^href\s*=\s*["']|["']$/gi,'').replace(/&amp;/g,'&');if(cleanUrl(u).ch)links++});return{px,links}}
function mxScrub(h){return String(h||'').replace(/<img\b[^>]*>/gi,t=>isPx(t)?'':t).replace(/href\s*=\s*(["'])([^"']+)\1/gi,(m,q,u)=>{const r=cleanUrl(u.replace(/&amp;/g,'&'));return r.ch?'href='+q+r.url.replace(/&/g,'&amp;')+q:m})}
const _sh=safeHtml;safeHtml=function(h,img){return _sh(mxScrub(h),img)};
const SHORT=/^(bit\.ly|t\.co|tinyurl\.com|goo\.gl|ow\.ly|is\.gd|buff\.ly|rebrand\.ly|cutt\.ly|shorturl\.at|lnkd\.in|t\.ly)$/i;
function mxLink(href,text){let u;try{u=new URL(href)}catch(e){return}if(!/^https?:$/.test(u.protocol))return;const host=u.hostname.replace(/^www\./,'').toLowerCase(),tr=J('asaxMailTrust',[]),cl=cleanUrl(href),fl=[];
 if(host.slice(-8)==='asax.co.ke'||tr.indexOf(host)>=0){window.open(cl.url,'_blank','noopener,noreferrer');return}
 const tx=String(text||'').trim(),tm2=/^(?:https?:\/\/)?(?:www\.)?([a-z0-9.-]+\.[a-z]{2,})/i.exec(tx);if(tm2&&tm2[1].toLowerCase()!==host&&!host.endsWith('.'+tm2[1].toLowerCase()))fl.push('The link text says <b>'+esc(tm2[1])+'</b> but it actually goes to <b>'+esc(host)+'</b>.');
 if(/^xn--|\.xn--/.test(host))fl.push('The address uses look-alike (punycode) characters.');if(/^\d{1,3}(\.\d{1,3}){3}$/.test(host))fl.push('It points to a raw IP address.');if(u.protocol==='http:')fl.push('It is not encrypted (http).');if(SHORT.test(host))fl.push('It is a shortened link, so the real destination is hidden.');if(u.username)fl.push('It contains a username in the address, a common trick.');
 const m=modal(`<div class="center"><div class="tile" style="margin:0 auto 14px">${fl.length?I.warn:I.shield}</div><h2>Leaving ASAX MAIL</h2><p class="sub">You are about to open an external website.</p></div><div class="mx-lkb"><b>${esc(host)}</b><code>${esc(cl.url.length>220?cl.url.slice(0,220)+'…':cl.url)}</code></div>${cl.ch?`<p class="sub" style="font-size:13px">Removed ${cl.ch} tracking tag${cl.ch>1?'s':''} from this link.</p>`:''}${fl.map(f=>`<div class="mx-sec wn" style="margin:8px 0">${I.warn}<div>${f}</div></div>`).join('')}<div style="display:flex;gap:10px;margin-top:20px"><button class="btn ghost" style="flex:1" id="lkC">Cancel</button><button class="btn primary" style="flex:1" id="lkO">Open link</button></div><button class="link" id="lkT" style="display:block;margin:14px auto 0">Always trust ${esc(host)}</button>`);
 m.querySelector('#lkC').onclick=closeModal;m.querySelector('#lkO').onclick=()=>{closeModal();window.open(cl.url,'_blank','noopener,noreferrer')};m.querySelector('#lkT').onclick=()=>{const t=J('asaxMailTrust',[]);t.push(host);LSset('asaxMailTrust',t.slice(-100));closeModal();window.open(cl.url,'_blank','noopener,noreferrer')}}
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('.mx-rb a[href^="http"]');if(!a)return;e.preventDefault();e.stopPropagation();mxLink(a.href,a.textContent)},true);
const _fit=mxFit;mxFit=function(f){_fit(f);try{const d=f.contentDocument;if(d&&!f._lk){f._lk=1;d.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href]');if(!a)return;const h=a.getAttribute('href')||'';if(/^https?:/i.test(h)){e.preventDefault();mxLink(h,a.textContent)}else if(/^javascript:/i.test(h))e.preventDefault()},true)}}catch(x){}};
window.mxFit=mxFit;

/* reader extras */
function smartReplies(c){if(c.box!=='in'||c.nr||c.loaded===false||c.body==null)return[];const m=mxMeta(c);if(m.lock&&MS.dec[c.id]==null)return[];if(m.exp&&m.exp<Date.now())return[];const t=String(MS.dec[c.id]!=null?MS.dec[c.id]:c.body).toLowerCase(),r=[];
 if(/meeting|call\b|schedule|available|calendar|appointment/.test(t))r.push('That time works for me. See you then.','Could we move it to later this week?');
 if(/invoice|payment|receipt|paid|statement/.test(t))r.push('Received, thank you. I will process it today.');
 if(/thank/.test(t))r.push("You're welcome. Happy to help!");
 if(t.indexOf('?')>=0)r.push('Yes, that works for me.','Let me check and get back to you shortly.');
 r.push('Thanks, got it!','Noted. I will follow up soon.');return Array.from(new Set(r)).slice(0,4)}
const _rd=reader;reader=function(){let h=_rd(),c=MS.cur;if(!c)return h;const p=peer(c.peer),a=p.addr;
 h=h.replace('<div class="mx-mi"><b>','<div class="mx-mi"><b class="mx-pl" title="Contact view" onclick="mxContact()">');
 const dom=(/@([^@\s>]+)/.exec(a||'')||[])[1]||'',bd=c.box==='in'&&a?(isInt(a)?'<span class="mx-vd ok">'+I.check+' ASAX MAIL verified</span>':'<span class="mx-vd">'+esc(dom)+'</span>'):'';
 const sr=smartReplies(c),sm=sr.length?'<div class="mx-sr"><span>Quick reply</span>'+sr.map(t=>'<button data-t="'+esc(t)+'" onclick="mxQuick(this.dataset.t)">'+esc(t)+'</button>').join('')+'</div>':'';
 return h.replace(/(<div class="mx-dt">[^<]*<\/div><\/div>)/,'$1'+sm).replace(/(<span class="ad">[^<]*<\/span>)/,'$1'+bd)};
function mxQuick(t){mxReply();const bo=$('#mxBo');if(bo){bo.value=t+bo.value;try{bo.setSelectionRange(t.length,t.length)}catch(e){}const s=$('#mxS');if(s)s.focus()}}

/* contact view */
function mxContact(addr){const c=MS.cur;const a=(addr||(c?peer(c.peer).addr:'')||'').toLowerCase();if(!a)return;
 const mine=MS.items.filter(i=>String(i.peer||'').toLowerCase().indexOf(a)>=0).sort((x,y)=>y.at-x.at),rc=mine.filter(i=>i.box==='in'),st=mine.filter(i=>i.box==='out'),at=mine.filter(i=>i.na),pr=peer((mine.find(i=>i.box==='in')||{}).peer||''),nm=pr.name||a,dom=(a.split('@')[1]||''),known=J('asaxMailCt',[]).indexOf(a)>=0;
 const m=modal(`<button class="mx-x" id="ctX" title="Close" style="position:absolute;top:14px;right:14px">${I.x}</button><div class="mx-ctop">${av(nm,60,a)}<div><h2 style="margin:0">${esc(nm)}</h2><div class="mono" style="text-transform:none;letter-spacing:0;word-break:break-all">${esc(a)}</div><div style="margin-top:6px;display:flex;gap:6px;flex-wrap:wrap">${isInt(a)?'<span class="mx-vd ok">'+I.check+' ASAX MAIL verified</span>':'<span class="mx-vd">'+esc(dom)+'</span>'}${known?'<span class="mx-vd ok">Saved contact</span>':''}</div></div></div>
 <div class="mx-cs"><div><b>${rc.length}</b><span>received</span></div><div><b>${st.length}</b><span>sent</span></div><div><b>${at.length}</b><span>with files</span></div><div><b>${mine.length?esc(tm(mine[mine.length-1].at)):'–'}</b><span>first seen</span></div></div>
 <div class="mx-sh2">Recent threads <small>(in ${esc(({in:'Inbox',star:'Starred',out:'Sent',draft:'Drafts',trash:'Trash'})[MS.box]||'this folder')})</small></div>${mine.length?mine.slice(0,8).map(i=>`<div class="mx-cth" data-id="${esc(i.id)}"><b>${esc(i.subject||'(no subject)')}</b><span>${esc(tm(i.at))}${i.box==='out'?' · you':''}</span></div>`).join(''):'<div class="sub" style="font-size:13px">No messages loaded for this contact here.</div>'}
 ${at.length?`<div class="mx-sh2">Attachments rail</div><div class="mx-rail">${at.slice(0,12).map(i=>`<div class="mx-rch" data-id="${esc(i.id)}">${I.clip}<b>${esc(i.subject||'(no subject)')}</b><span>${i.na} file${i.na>1?'s':''} · ${esc(tm(i.at))}</span></div>`).join('')}</div>`:''}
 <div style="display:flex;gap:10px;margin-top:20px"><button class="btn" style="flex:1" id="ctS">Search from:</button><button class="btn primary" style="flex:1" id="ctC">${I.pen} Write</button></div>`);
 m.querySelectorAll('[data-id]').forEach(x=>x.onclick=()=>{closeModal();mxOpen(x.dataset.id)});m.querySelector('#ctX').onclick=closeModal;m.querySelector('#ctS').onclick=()=>{closeModal();MS.q='from:'+a;paint()};m.querySelector('#ctC').onclick=()=>{closeModal();compose({to:a})}}

/* composer extras */
const mxUndo=()=>{const v=+J('asaxMailUndo',5);return CX.undo||(v>=3&&v<=60?v:5)};
function mxNeedsAtt(b){return /\b(attached|attachment|attaching|enclosed|resume|résumé|my cv|see attached|find attached)\b/i.test(String(b||'').replace(/^>.*$/gm,'').replace(/On .* wrote:[\s\S]*$/,''))}
async function mxSendX(d){d=Object.assign({},d);let b=String(d.body||'');
 if(CX.pw){b=await lockText(b,CX.pw);d.locked=true}
 if(CX.exp){const ts=Date.now()+CX.exp*36e5;b=b.replace(/\s+$/,'')+'\n\n[asax:exp='+ts+']';d.expires=ts}
 d.body=b;return d}
const _api=api;api=async function(a,d,au){if(a==='mailSend'&&d&&!d.__x&&(CX.pw||CX.exp))d=await mxSendX(d);if(d&&d.__x){d=Object.assign({},d);delete d.__x}return _api(a,d,au)};
function mxComposeX(k){CX.exp=0;CX.pw='';CX.undo=0;const card=k.card,cf=card.querySelector('.mx-cf');if(!cf)return;
 const tz=(()=>{try{return Intl.DateTimeFormat().resolvedOptions().timeZone}catch(e){return 'local'}})(),u=+J('asaxMailUndo',5);
 cf.insertAdjacentHTML('beforebegin',`<div class="mx-opt"><label>${I.hour} Expires<select id="xE"><option value="0">Never</option><option value="1">1 hour</option><option value="24">1 day</option><option value="168">7 days</option><option value="720">30 days</option></select></label><label>${I.lock} Passcode<input id="xP" type="text" autocomplete="off" placeholder="optional" maxlength="60"></label><label>${I.undo} Undo<select id="xU">${[3,5,10,20,30].map(n=>`<option value="${n}"${n===u?' selected':''}>${n}s</option>`).join('')}</select></label><button type="button" class="btn mini" id="xS">${I.clock} Schedule</button></div><div class="mx-opt" id="xSr" hidden><button type="button" class="btn mini" data-w="t8">Tomorrow 8:00</button><button type="button" class="btn mini" data-w="e18">This evening 18:00</button><button type="button" class="btn mini" data-w="m8">Monday 8:00</button><input type="datetime-local" id="xD"><button type="button" class="btn mini primary" id="xG">Schedule send</button><span class="mono" style="text-transform:none">${esc(tz)}</span></div><div class="mx-opn" id="xN"></div>`);
 const $c=s=>card.querySelector(s),note=()=>{$c('#xN').textContent=(CX.pw?'Body is encrypted on your device. The recipient needs the passcode. Attachments are not encrypted. ':'')+(CX.exp?'Hidden in ASAX MAIL after '+new Date(Date.now()+CX.exp*36e5).toLocaleString()+'.':'')};
 $c('#xE').onchange=e=>{CX.exp=+e.target.value;note()};$c('#xP').oninput=e=>{CX.pw=e.target.value.trim();note()};$c('#xU').onchange=e=>{CX.undo=+e.target.value;LSset('asaxMailUndo',CX.undo)};
 $c('#xS').onclick=()=>{const r=$c('#xSr');r.hidden=!r.hidden};
 const at=(h,d)=>{const x=new Date();x.setDate(x.getDate()+d);x.setHours(h,0,0,0);return x.getTime()};
 const sch=async ts=>{const g=k.get();if(!g.to.trim())return bad('Add a recipient');if(!g.body.trim()&&!g.subject.trim())return bad('Write something first');if(ts<=Date.now()+3e4)return bad('Pick a time in the future');
  const P=Object.assign({},g,{files:k.files().map(f=>({name:f.name,type:f.type,data:f.data}))});let X;try{X=await mxSendX(P)}catch(e){return bad('Could not encrypt','Your browser may not support it')}
  const L=J(SCH_K,[]);L.push({id:'s'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),at:ts,to:g.to,subject:g.subject,p:X});
  try{localStorage.setItem(SCH_K,JSON.stringify(L))}catch(e){return bad('Too large to schedule','Remove attachments and try again')}
  k.close();ok('Scheduled',new Date(ts).toLocaleString(undefined,{weekday:'short',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})+' · sends while ASAX MAIL is open');paint()};
 card.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{const w=b.dataset.w,d=new Date();sch(w==='t8'?at(8,1):w==='e18'?(at(18,0)>Date.now()?at(18,0):at(18,1)):at(8,(8-d.getDay()+7)%7||7))});
 $c('#xG').onclick=()=>{const v=$c('#xD').value;if(!v)return bad('Pick a date and time');sch(new Date(v).getTime())}}
async function mxSchedTick(){if(!TOKEN||!ME||!allowed())return;const L=J(SCH_K,[]),now=Date.now(),due=L.filter(x=>x.at<=now);if(!due.length)return;
 LSset(SCH_K,L.filter(x=>x.at>now));
 for(const x of due){try{await _api('mailSend',x.p);ok('Scheduled message sent',x.subject||x.to)}catch(e){x.at=Date.now()+6e4;const cur=J(SCH_K,[]);cur.push(x);LSset(SCH_K,cur);bad('Scheduled send failed','Will retry: '+(e.message||''))}}
 loadBox(true);loadState();paint()}
setInterval(mxSchedTick,10000);
function mxSched(){const L=J(SCH_K,[]).sort((a,b)=>a.at-b.at);
 const m=modal(`<div class="mx-ch"><div><span class="mono">ASAX MAIL</span><h2>Scheduled messages</h2></div></div><p class="sub" style="font-size:13px">Scheduled messages send while ASAX MAIL is open in this browser.</p>${L.length?L.map(x=>`<div class="mx-mr"><div style="flex:1;min-width:0"><b>${esc(x.subject||'(no subject)')}</b><span class="mono" style="display:block;text-transform:none;letter-spacing:0">To ${esc(x.to)} · ${esc(new Date(x.at).toLocaleString())}</span></div><button class="btn mini" data-n="${esc(x.id)}">Send now</button><button class="btn mini danger" data-c="${esc(x.id)}">Cancel</button></div>`).join(''):'<div class="empty">Nothing scheduled</div>'}<button class="btn ghost block" onclick="closeModal()">Done</button>`);
 m.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{LSset(SCH_K,J(SCH_K,[]).filter(x=>x.id!==b.dataset.c));ok('Cancelled');closeModal();mxSched();paint()});
 m.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>{const l=J(SCH_K,[]),x=l.find(z=>z.id===b.dataset.n);if(x){x.at=Date.now()-1;LSset(SCH_K,l);closeModal();mxSchedTick()}})}
const BT=()=>{const n=(ME&&ME.firstName)||'';return[
 {n:'Ticket update',s:'Update on your request',b:'Hi,\n\nHere is an update on your request.\n\nTicket: #____\nStatus: In progress\n\nWhat we did:\n- \n\nNext step:\n- \n\nExpected resolution: \n\nThanks,\n'+n},
 {n:'Meeting request',s:'Meeting request',b:'Hi,\n\nCould we meet to discuss ____?\n\nProposed times:\n- \n- \n\nIt should take about 30 minutes. Let me know what works.\n\nThanks,\n'+n},
 {n:'Invoice follow-up',s:'Invoice follow-up',b:'Hi,\n\nA friendly reminder that invoice #____ for ____ is due on ____.\n\nPlease let me know if you have any questions.\n\nThanks,\n'+n},
 {n:'Out of office',s:'Out of office',b:'Hi,\n\nThank you for your message. I am away until ____ with limited access to email. I will reply when I return.\n\nKind regards,\n'+n},
 {n:'Polite decline',s:'',b:'Hi,\n\nThank you for thinking of me. Unfortunately I am unable to take this on right now. I appreciate you asking.\n\nBest,\n'+n}]};
const mxBT=BT;
function mxBuiltinTpl(){return '<div class="mx-tph"><b>Ready-made</b><span>Ticket and business templates</span></div><div class="mx-tpc">'+BT().map((t,i)=>'<span class="mx-fc"><a href="#" data-b="'+i+'" class="tpb" style="color:inherit;text-decoration:none">'+esc(t.n)+'</a></span>').join('')+'</div>'}

/* disposable aliases */
function mxAliases(){const ex=MS.boxes.slice(1),mu=J('asaxMailMute',{}),full2=MS.boxes.length>=MS.max;
 const m=modal(`<div class="mx-ch"><div><span class="mono">ASAX MAIL</span><h2>Disposable aliases</h2></div></div><p class="sub" style="font-size:13px">Give a throwaway address to sign-ups and newsletters. Mute it to hide its mail, or burn it to delete it and move its messages to Trash. (${MS.boxes.length} of ${MS.max} addresses used)</p>
 ${ex.length?ex.map(b=>`<div class="mx-mr"><div style="flex:1;min-width:0"><b style="word-break:break-all">${esc(b.h)}@${esc(MS.domain)}</b>${mu[b.h]?' <span class="chip warn">MUTED</span>':''}<span class="mono" style="display:block;text-transform:none;letter-spacing:0">${esc(b.n||'Alias')}</span></div><button class="btn mini" data-cp="${esc(b.h)}">Copy</button><button class="btn mini" data-mu="${esc(b.h)}">${mu[b.h]?'Unmute':'Mute'}</button><button class="btn mini danger" data-bn="${esc(b.h)}">Burn</button></div>`).join(''):'<div class="empty">No aliases yet</div>'}
 <label>Create a disposable alias</label><div class="mx-claim"><input id="alL" maxlength="20" placeholder="what is it for? (e.g. netflix)" autocomplete="off"><span>@${esc(MS.domain)}</span></div>
 <button class="btn primary block" id="alN"${full2?' disabled':''}>${full2?'Address limit reached':'Generate alias'}</button><button class="btn ghost block" style="margin-top:10px" onclick="closeModal()">Done</button>`);
 m.querySelectorAll('[data-cp]').forEach(b=>b.onclick=()=>mxCopy(b.dataset.cp+'@'+MS.domain));
 m.querySelectorAll('[data-mu]').forEach(b=>b.onclick=()=>{const t=J('asaxMailMute',{}),h=b.dataset.mu;if(t[h])delete t[h];else t[h]=1;LSset('asaxMailMute',t);paint();closeModal();mxAliases()});
 m.querySelectorAll('[data-bn]').forEach(b=>b.onclick=async()=>{const h=b.dataset.bn;if(!confirm('Burn '+h+'@'+MS.domain+'? The address stops working and its messages are moved to Trash.'))return;
  try{const ids=MS.items.filter(i=>i.addr===h).map(i=>i.id);if(ids.length)await api('mailAct',{ids,op:'trash'});const r=await api('mailBox',{op:'del',h});applyState(r);const t=J('asaxMailMute',{});delete t[h];LSset('asaxMailMute',t);ok('Alias burned',h+'@'+MS.domain);closeModal();loadBox(true);paint()}catch(e){bad(e.message)}});
 const nb=m.querySelector('#alN');if(nb)nb.onclick=async()=>{const lab=(m.querySelector('#alL').value||'').trim(),slug=lab.toLowerCase().replace(/[^a-z0-9]/g,'').slice(0,10),h='tmp-'+(slug?slug+'-':'')+Math.random().toString(36).slice(2,6);
  try{const r=await api('mailBox',{op:'add',h,name:'Disposable'+(lab?' · '+lab:''),rp:'open',hours:'24'});applyState(r);mxCopy(h+'@'+MS.domain);ok('Alias created',h+'@'+MS.domain);closeModal();mxAliases();paint()}catch(e){bad(e.message)}}}

/* command palette (:) */
function palCmds(){const c=MS.cur,k=[],a=(l,f,h)=>k.push({l,f,h:h||''});
 a('Compose new message',()=>mxCompose(),'c');
 [['in','Inbox'],['star','Starred'],['out','Sent'],['draft','Drafts'],['trash','Trash']].forEach(x=>a('Go to '+x[1],()=>mxBox(x[0])));
 a('Show unread only',()=>mxFilter('unread'));a('Show starred only',()=>mxFilter('star'));a('Show messages with files',()=>mxFilter('att'));a('Show all messages',()=>{MS.cat='';mxFilter('all')});
 CATS.slice(1).forEach(x=>a('Split inbox: '+x[1],()=>{mxBox('in');mxCat(x[0])}));
 a('Refresh now',()=>mxRefresh());a('Mark all as read',()=>mxReadAll());a('Search messages',()=>{const q=$('#mxq');if(q)q.focus()},'/');
 if(c){if(c.box==='in'){a('Reply',()=>mxReply(),'r');a('Snooze…',()=>mxSnooze(),'z');a('Mark unread',()=>mxDo('unread'),'u')}a('Forward',()=>mxFwd(),'f');a(c.star?'Unstar':'Star',()=>mxDo(c.star?'unstar':'star'),'s');a('Move to Trash',()=>mxDo(c.trash?'delete':'trash'),'#');a('Open contact card',()=>mxContact());a('Search from this sender',()=>{MS.q='from:'+peer(c.peer).addr;paint()})}
 a('Disposable aliases',()=>mxAliases());a('Scheduled messages',()=>mxSched());a(MS.paused?'Resume live updates':'Pause live updates',()=>mxLive());a(MS.snd?'Turn sound off':'Turn sound on',()=>mxSnd());a('Keyboard shortcuts',()=>mxHelp(),'?');return k}
function mxPal(){const items=palCmds();let sel=0,vis2=items;
 const m=modal('<div class="mx-ch"><div><span class="mono">ASAX MAIL</span><h2>Commands</h2></div><button class="mx-x" id="pcX" title="Close">'+I.x+'</button></div><input id="pcQ" placeholder="Type a command…" autocomplete="off" spellcheck="false" style="margin-bottom:10px"><div id="pcL" class="mx-pcl"></div>');
 const q=m.querySelector('#pcQ'),L=m.querySelector('#pcL');m.querySelector('#pcX').onclick=closeModal;
 const draw=()=>{const w=q.value.toLowerCase().split(/\s+/).filter(Boolean);vis2=items.filter(x=>w.every(t=>x.l.toLowerCase().includes(t)));if(sel>=vis2.length)sel=Math.max(0,vis2.length-1);L.innerHTML=vis2.length?vis2.map((x,i)=>'<div class="mx-pci'+(i===sel?' on':'')+'" data-i="'+i+'"><span>'+esc(x.l)+'</span>'+(x.h?'<kbd>'+esc(x.h)+'</kbd>':'')+'</div>').join(''):'<div class="empty">No matching command</div>';const o=L.querySelector('.on');if(o)o.scrollIntoView({block:'nearest'})};
 const run=()=>{const x=vis2[sel];if(!x)return;closeModal();setTimeout(()=>{try{x.f()}catch(e){}},30)};
 q.oninput=()=>{sel=0;draw()};q.onkeydown=e=>{if(e.key==='ArrowDown'){e.preventDefault();sel=Math.min(vis2.length-1,sel+1);draw()}else if(e.key==='ArrowUp'){e.preventDefault();sel=Math.max(0,sel-1);draw()}else if(e.key==='Enter'){e.preventDefault();run()}else if(e.key==='Escape')closeModal()};
 L.onclick=e=>{const r=e.target.closest('.mx-pci');if(r){sel=+r.dataset.i;run()}};draw();q.focus()}
document.addEventListener('keydown',e=>{try{if(!allowed()||curView()!=='mail'||!MS.handle||e.ctrlKey||e.metaKey||e.altKey)return;const t=e.target,g=t&&t.tagName;if(g==='INPUT'||g==='TEXTAREA'||g==='SELECT'||(t&&t.isContentEditable)||document.querySelector('.modal'))return;if(e.key===':'){e.preventDefault();mxPal()}}catch(x){}});
const _lb=liveBar;liveBar=function(){return _lb().replace(/<\/div>$/,'<button class="mx-lv" onclick="mxPal()" title="Command palette (:)">Commands</button></div>')};
Object.assign(window,{mxCat,mxUnlock,mxExpireNow,mxQuick,mxContact,mxSched,mxAliases,mxPal,mxLink});
setInterval(()=>{if(document.hidden||!TOKEN||!ME||!allowed())return;if(curView()==='mail'&&MS.handle)loadBox(true);else loadState()},60000);

/* ── attachment kit v3.2 ── */
const FN=10,FS=5242880,FT=7340032;
const MIME={};('text/plain:txt,log,ini,cfg,md,srt,vtt|text/csv:csv|text/tab-separated-values:tsv|text/html:html,htm|text/css:css|text/javascript:js,mjs|application/json:json|application/xml:xml|application/yaml:yml,yaml|text/x-source:ts,jsx,tsx,py,java,c,h,cpp,cs,go,rs,rb,php,swift,kt,sql,sh,bat,ps1,gs|text/calendar:ics|text/vcard:vcf|message/rfc822:eml|application/pdf:pdf|application/msword:doc|application/vnd.openxmlformats-officedocument.wordprocessingml.document:docx|application/vnd.ms-excel:xls|application/vnd.openxmlformats-officedocument.spreadsheetml.sheet:xlsx|application/vnd.ms-powerpoint:ppt|application/vnd.openxmlformats-officedocument.presentationml.presentation:pptx|application/vnd.oasis.opendocument.text:odt|application/vnd.oasis.opendocument.spreadsheet:ods|application/vnd.oasis.opendocument.presentation:odp|application/rtf:rtf|application/epub+zip:epub|image/jpeg:jpg,jpeg|image/png:png|image/gif:gif|image/webp:webp|image/avif:avif|image/bmp:bmp|image/svg+xml:svg|image/tiff:tif,tiff|image/heic:heic,heif|image/x-icon:ico|image/vnd.adobe.photoshop:psd|audio/mpeg:mp3|audio/wav:wav|audio/ogg:ogg,oga,opus|audio/mp4:m4a|audio/aac:aac|audio/flac:flac|audio/midi:mid,midi|video/mp4:mp4,m4v|video/webm:webm|video/quicktime:mov|video/x-msvideo:avi|video/x-matroska:mkv|video/3gpp:3gp|application/zip:zip|application/vnd.rar:rar|application/x-7z-compressed:7z|application/gzip:gz,tgz|application/x-tar:tar|application/vnd.android.package-archive:apk|font/ttf:ttf|font/otf:otf|font/woff:woff|font/woff2:woff2').split('|').forEach(g=>{const[t,e]=g.split(':');e.split(',').forEach(x=>{MIME[x]=t})});
const mime=n=>MIME[ext(n).toLowerCase()]||'application/octet-stream';
const kind=n=>{const m=mime(n);return /^image/.test(m)?'IMG':/^audio/.test(m)?'AUD':/^video/.test(m)?'VID':/zip|rar|7z|tar/.test(m)?'ZIP':ext(n).slice(0,4)};
const RISKY=/\.(exe|msi|bat|cmd|com|scr|ps1|vbs|js|jar|apk|dll|sh|app|dmg|iso|lnk|reg|hta|html?|svg|docm|xlsm|pptm)$/i;
const bytes=b=>Uint8Array.from(atob(b),c=>c.charCodeAt(0));
const save=(blob,name)=>{const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),8000)};
const CRC=Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=n&1?0xEDB88320^(n>>>1):n>>>1;return n>>>0});
const crc=d=>{let c=-1;for(let i=0;i<d.length;i++)c=CRC[(c^d[i])&255]^(c>>>8);return (c^-1)>>>0};
/* uncompressed ZIP: list = [{name, bytes}] */
function zip(list){const out=[],dir=[],seen={},enc=new TextEncoder();let off=0,len=0;
 const rec=a=>{const b=[];a.forEach(([v,n])=>{for(let i=0;i<n;i++)b.push((v>>>(8*i))&255)});return new Uint8Array(b)};
 list.forEach(f=>{let nm=String(f.name||'file').replace(/[\\/]+/g,'_');while(seen[nm])nm='copy-'+nm;seen[nm]=1;
  const n=enc.encode(nm),d=f.bytes,c=[[20,2],[0x800,2],[0,2],[0,2],[33,2],[crc(d),4],[d.length,4],[d.length,4],[n.length,2],[0,2]];
  const head=rec([[0x04034b50,4],...c]);out.push(head,n,d);
  const e=rec([[0x02014b50,4],[20,2],...c,[0,2],[0,2],[0,2],[0,4],[off,4]]);dir.push(e,n);off+=head.length+n.length+d.length;len+=e.length+n.length});
 return new Blob([...out,...dir,rec([[0x06054b50,4],[0,4],[list.length,2],[list.length,2],[len,4],[off,4],[0,2]])],{type:'application/zip'})}
async function shrink(f){try{const im=await createImageBitmap(f),k=Math.min(1,2200/Math.max(im.width,im.height)),c=document.createElement('canvas');
 c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);
 const b=await new Promise(r=>c.toBlob(r,'image/jpeg',.82));return b&&b.size<f.size?new File([b],f.name.replace(/\.\w+$/,'')+'.jpg',{type:'image/jpeg'}):f}catch(e){return f}}
async function sha(data){try{const h=await crypto.subtle.digest('SHA-256',bytes(data)),x=Array.from(new Uint8Array(h),v=>v.toString(16).padStart(2,'0')).join('');mxCopy(x);ok('SHA-256 copied',x.slice(0,24)+'…')}catch(e){bad('Could not fingerprint this file')}}
/* themed PDF viewer (pdf.js), replaces the browser's built-in frame */
var MX_SB='<style>::-webkit-scrollbar{width:10px;height:10px}::-webkit-scrollbar-track,::-webkit-scrollbar-corner{background:transparent}::-webkit-scrollbar-thumb{background:rgba(128,134,150,.5);background-clip:padding-box;border:3px solid transparent;border-radius:99px}@supports not selector(::-webkit-scrollbar){*{scrollbar-width:thin;scrollbar-color:rgba(128,134,150,.5) transparent}}</style>';
const PDFJS='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';
let pdfLib;
const pdfLoad=()=>pdfLib||(pdfLib=new Promise((res,rej)=>{const t=document.createElement('script');t.src=PDFJS+'pdf.min.js';
 t.onload=()=>{window.pdfjsLib.GlobalWorkerOptions.workerSrc=PDFJS+'pdf.worker.min.js';res(window.pdfjsLib)};
 t.onerror=()=>{pdfLib=null;t.remove();rej(new Error('offline'))};document.head.appendChild(t)}));
async function mxPdf(box,data,url){
 const ic=d=>`<svg viewBox="0 0 24 24"><path d="${d}"/></svg>`,btn=(a,l,d)=>`<button type="button" data-p="${a}" title="${l}" aria-label="${l}">${ic(d)}</button>`;
 box.innerHTML=`<div class="mx-pbar">${btn('prev','Previous page','M6 15l6-6 6 6')}<span data-p="n">–</span>${btn('next','Next page','M6 9l6 6 6-6')}<i></i>${btn('out','Zoom out','M5 12h14')}<button type="button" data-p="fit" title="Fit to width">Fit</button>${btn('in','Zoom in','M5 12h14M12 5v14')}${btn('rot','Rotate','M20 11a8 8 0 10-2.3 6M20 4v7h-7')}<a href="${url}" target="_blank" rel="noopener" title="Open in new tab" aria-label="Open in new tab">${ic('M14 4h6v6M20 4l-9 9M18 14v6H4V6h6')}</a></div><div class="mx-pgs" tabindex="0"><p>Opening document…</p></div>`;
 const view=box.querySelector('.mx-pgs'),label=box.querySelector('[data-p=n]'),fit=box.querySelector('[data-p=fit]');
 let doc,zoom=1,rot=0,gen=0,cur=1,io,pages=[];
 const fail=t=>{view.innerHTML=`<p>${t}</p>`};
 const draw=async(el,g)=>{try{const pg=await doc.getPage(+el.dataset.n),r=(pg.rotate+rot)%360,w=pg.getViewport({scale:1,rotation:r}).width;
  const v=pg.getViewport({scale:Math.max(120,view.clientWidth-32)/w*zoom,rotation:r}),d=Math.min(devicePixelRatio||1,2,Math.sqrt(16e6/(v.width*v.height))),c=document.createElement('canvas');
  c.width=v.width*d;c.height=v.height*d;await pg.render({canvasContext:c.getContext('2d'),viewport:v,transform:[d,0,0,d,0,0]}).promise;
  if(g!==gen)return;el.style.width=v.width+'px';el.style.height=v.height+'px';el.replaceChildren(c)}catch(e){}};
 const layout=async()=>{const g=++gen,at=cur,pg=await doc.getPage(1),r=(pg.rotate+rot)%360,b=pg.getViewport({scale:1,rotation:r});if(g!==gen)return;
  const w=Math.max(120,view.clientWidth-32)*zoom,h=w*b.height/b.width;io&&io.disconnect();
  view.innerHTML='';pages=Array.from({length:doc.numPages},(_,i)=>{const el=document.createElement('div');el.className='mx-pg';el.dataset.n=i+1;el.style.cssText=`width:${w}px;height:${h}px`;view.appendChild(el);return el});
  io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){io.unobserve(e.target);draw(e.target,g)}}),{root:view,rootMargin:'400px'});
  pages.forEach(el=>io.observe(el));fit.textContent=zoom===1?'Fit':Math.round(zoom*100)+'%';go(at)};
 const mark=n=>{cur=n;label.textContent=n+' / '+doc.numPages};
 const go=n=>{n=Math.max(1,Math.min(doc.numPages,n));view.scrollTop=pages[n-1].offsetTop-16;mark(n)};
 view.onscroll=()=>{const y=view.scrollTop+view.clientHeight/3;let n=1;pages.forEach((el,i)=>{if(el.offsetTop<=y)n=i+1});if(doc)mark(n)};
 box.querySelector('.mx-pbar').onclick=e=>{const b=e.target.closest('button');if(!b||!doc)return;const a=b.dataset.p;
  if(a==='prev')return go(cur-1);if(a==='next')return go(cur+1);
  if(a==='rot')rot=(rot+90)%360;else zoom=a==='fit'?1:Math.max(.5,Math.min(3,zoom+(a==='in'?.25:-.25)));layout()};
 try{const lib=await pdfLoad(),task=lib.getDocument({data:data.slice(),isEvalSupported:false});
  task.onPassword=(send,why)=>{view.innerHTML=`<div class="mx-pw"><p>${why===2?'Wrong password. Try again.':'This PDF is password protected.'}</p><input type="password" placeholder="Password" aria-label="PDF password"><button type="button" class="btn primary">Unlock</button></div>`;
   const i=view.querySelector('input'),u=()=>{if(i.value)send(i.value)};view.querySelector('button').onclick=u;i.onkeydown=e=>{if(e.key==='Enter')u()};i.focus()};
  doc=await task.promise;if(!box.isConnected)return doc.destroy();mark(1);await layout();
  let last=view.clientWidth,t;const ro=new ResizeObserver(()=>{if(!box.isConnected){ro.disconnect();io.disconnect();return doc.destroy()}if(view.clientWidth===last)return;last=view.clientWidth;clearTimeout(t);t=setTimeout(layout,200)});ro.observe(view)
 }catch(e){fail('Preview unavailable. Use Download or open it in a new tab.')}}

/* own overlay, so the composer underneath stays open */
function mxShow(name,data,onDl){const m=mime(name),b=bytes(data),o=document.createElement('div');o.className='mx-ov';
 const media=/^(image\/(png|jpeg|gif|webp|avif|bmp)|audio\/|video\/|application\/pdf)/.test(m),text=/^(text\/|message\/|application\/(json|xml|yaml))/.test(m),url=media?URL.createObjectURL(new Blob([b],{type:m})):'';
 const view=/^image/.test(m)&&media?`<img src="${url}" alt="">`:/^audio/.test(m)?`<audio controls src="${url}"></audio>`:/^video/.test(m)?`<video controls src="${url}"></video>`:/pdf/.test(m)?'<div class="mx-pdf"></div>':text?'<pre></pre>':'<p>No preview for this format. Download it to open.</p>';
 o.innerHTML=`<div class="mx-ovc"><b>${esc(name)}</b><span class="mono">${esc(fmt(b.length)||'0 B')} · ${esc(m)}</span>${view}<div class="mx-cf"><button class="btn" data-a="h">Copy SHA-256</button><button class="btn" data-a="d">Download</button><button class="btn primary" data-a="x">Close</button></div></div>`;
 if(text)o.querySelector('pre').textContent=new TextDecoder().decode(b.subarray(0,200000));
 const close=()=>{o.remove();if(url)URL.revokeObjectURL(url);document.removeEventListener('keydown',esck,true)},esck=e=>{if(e.key==='Escape'){e.stopPropagation();close()}};
 document.addEventListener('keydown',esck,true);
 o.onclick=e=>{if(e.target===o)return close();const a=e.target.closest('[data-a]');if(!a)return;if(a.dataset.a==='x')close();else if(a.dataset.a==='h')sha(data);else onDl?onDl():save(new Blob([b],{type:'application/octet-stream'}),name)};
 document.body.appendChild(o);const pv=o.querySelector('.mx-pdf');if(pv){o.firstChild.classList.add('wide');mxPdf(pv,b,url)}}
function mxKit(k){const card=k.card,row=card.querySelector('#mxFl');if(!row)return;
 row.insertAdjacentHTML('afterend','<div class="mx-kit"><button type="button" class="btn mini" data-k="folder">Add folder</button><button type="button" class="btn mini" data-k="voice">Voice note</button><button type="button" class="btn mini" data-k="dict">Dictate</button><button type="button" class="btn mini" data-k="shrink">Shrink photos</button><button type="button" class="btn mini" data-k="zip">Zip files</button><span class="mono" data-k="wc"></span></div><input type="file" data-k="dir" webkitdirectory multiple hidden>');
 const q=n=>card.querySelector('[data-k="'+n+'"]'),dir=q('dir'),wc=q('wc');
 const count=()=>{const n=(k.bo.value.match(/\S+/g)||[]).length;wc.textContent=n?n+' words · '+Math.ceil(n/200)+' min read':''};
 k.bo.addEventListener('input',count);setTimeout(count,0);
 q('folder').onclick=()=>dir.click();dir.onchange=async()=>{await k.addFiles(dir.files);dir.value=''};
 card.addEventListener('paste',e=>{const f=e.clipboardData&&e.clipboardData.files;if(f&&f.length){e.preventDefault();k.addFiles(f)}});
 q('shrink').onclick=async()=>{let saved=0;for(const f of k.files){if(!/^image\/(jpeg|png|webp|bmp)$/.test(f.type))continue;const n=await shrink(new File([bytes(f.data)],f.name,{type:f.type}));if(n.size<f.size){saved+=f.size-n.size;Object.assign(f,{name:n.name,type:n.type,size:n.size,data:await rd(n)})}}k.draw();saved?ok('Photos shrunk','Saved '+fmt(saved)):ok('Nothing to shrink')};
 q('zip').onclick=async()=>{if(!k.files.length)return bad('Attach files first');const z=zip(k.files.map(f=>({name:f.name,bytes:bytes(f.data)})));if(z.size>FS)return bad('Zip would be too large','Limit is '+fmt(FS)+' per file');
  const data=await rd(z);k.files.splice(0,k.files.length,{name:'attachments.zip',type:'application/zip',size:z.size,data});k.touch();k.draw()};
 let rec=null,sr=null,watch=0;
 const stop=()=>{clearInterval(watch);if(rec&&rec.state!=='inactive')rec.stop();if(sr)sr.stop()};
 const guard=()=>{clearInterval(watch);watch=setInterval(()=>{if(!document.body.contains(k.bo))stop()},1000)};
 q('voice').onclick=async()=>{const b=q('voice');if(rec&&rec.state==='recording')return rec.stop();
  try{const stream=await navigator.mediaDevices.getUserMedia({audio:true}),parts=[];rec=new MediaRecorder(stream);rec.ondataavailable=e=>parts.push(e.data);
   rec.onstop=()=>{stream.getTracks().forEach(t=>t.stop());b.textContent='Voice note';if(!document.body.contains(k.bo))return;const t=(rec.mimeType||'audio/webm').split(';')[0];k.addFiles([new File(parts,'voice-note-'+Date.now()+(/mp4/.test(t)?'.m4a':/ogg/.test(t)?'.ogg':'.webm'),{type:t})])};
   rec.start();b.textContent='■ Stop recording';guard()}catch(e){bad('Microphone unavailable')}};
 q('dict').onclick=()=>{const R=window.SpeechRecognition||window.webkitSpeechRecognition,b=q('dict');if(!R)return bad('Dictation is not supported in this browser');if(sr)return sr.stop();
  sr=new R();sr.continuous=true;sr.lang=navigator.language||'en-US';
  sr.onresult=e=>{for(let i=e.resultIndex;i<e.results.length;i++)if(e.results[i].isFinal){const t=e.results[i][0].transcript.trim();k.bo.setRangeText((k.bo.selectionStart?' ':'')+t,k.bo.selectionStart,k.bo.selectionEnd,'end');k.bo.dispatchEvent(new Event('input'));k.touch();if(k.bo.oninput)k.bo.oninput()}};
  sr.onerror=()=>bad('Dictation stopped');sr.onend=()=>{sr=null;b.textContent='Dictate'};sr.start();b.textContent='■ Stop dictating';guard()}}
/* received files: preview every format, warn on risky ones, download all */
const _dl=mxDl;mxDl=async function(i){const a=MS.cur&&MS.cur.att[i];if(a&&RISKY.test(a.name)&&!confirm(a.name+' can run code on your device. Only open it if you trust the sender. Download?'))return;return _dl(i)};
mxView=async function(i){const c=MS.cur,a=c&&c.att[i];if(!a)return;try{island('load','Opening '+a.name+'…');const r=await attGet(c,a);hideIsland();mxShow(a.name,r.data,()=>mxDl(i))}catch(e){bad(e.message)}};
async function mxDlAll(){const c=MS.cur;if(!c||!c.att)return;if(c.att.some(a=>RISKY.test(a.name))&&!confirm('Some of these files can run code. Only continue if you trust the sender.'))return;
 try{island('load','Zipping '+c.att.length+' files…');const L=[];for(const a of c.att){const r=await attGet(c,a);L.push({name:a.name,bytes:bytes(r.data)})}save(zip(L),'attachments.zip');ok('Downloaded',L.length+' files')}catch(e){bad(e.message)}}
const _rdA=reader;reader=function(){const h=_rdA(),c=MS.cur;return c&&c.att&&c.att.length>1?h.replace('<div class="mx-att">','<button class="btn mini" style="margin-top:18px" onclick="mxDlAll()">Download all as ZIP</button><div class="mx-att">'):h};
const kst=document.createElement('style');kst.textContent='.mx-ovc.wide{width:min(900px,100%);height:90vh;overflow:hidden}.mx-ovc.wide>b,.mx-ovc.wide>span,.mx-ovc.wide>.mx-cf{flex:none}.mx-ovc.wide>.mx-cf{margin-top:2px}.mx-pdf{flex:1;min-height:0;display:flex;flex-direction:column;border:1px solid var(--rim);border-radius:14px;overflow:hidden;background:var(--surface-2)}.mx-pbar{display:flex;align-items:center;gap:4px;padding:6px 8px;background:var(--surface);border-bottom:1px solid var(--rim)}.mx-pbar i{margin-left:auto}.mx-pbar span{font:500 12px var(--mono);color:var(--text-2);min-width:48px;text-align:center}.mx-pbar button,.mx-pbar a{display:grid;place-items:center;min-width:32px;height:32px;padding:0 6px;border:0;border-radius:9px;background:none;color:var(--text-2);font:600 12px var(--sans);cursor:pointer}.mx-pbar button:hover,.mx-pbar a:hover{background:var(--rim);color:var(--text)}.mx-pbar svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}.mx-pgs{position:relative;flex:1;min-height:0;overflow:auto;padding:16px}.mx-pgs>p,.mx-pw{color:var(--text-2);text-align:center;margin:40px auto}.mx-pw input{display:block;margin:0 auto 10px;padding:10px 12px;border-radius:10px;border:1px solid var(--rim-hi);background:var(--surface);color:var(--text)}.mx-pg{margin:0 auto 14px;background:#fff;border-radius:6px;box-shadow:0 10px 30px rgba(0,0,0,.35);overflow:hidden}.mx-pg:last-child{margin-bottom:0}.mx-pg canvas{display:block;width:100%;height:100%}.mx-ov *{scrollbar-width:auto;scrollbar-color:auto}.mx-ov ::-webkit-scrollbar{width:10px;height:10px}.mx-ov ::-webkit-scrollbar-track,.mx-ov ::-webkit-scrollbar-corner{background:transparent;border:0}.mx-ov ::-webkit-scrollbar-thumb{min-height:40px;border:3px solid transparent;border-radius:99px;background:linear-gradient(180deg,var(--lumen),var(--ok)) padding-box;box-shadow:none}@supports not selector(::-webkit-scrollbar){.mx-ov *{scrollbar-width:thin;scrollbar-color:var(--lumen) transparent}}.mx-k{font:600 9.5px var(--mono);color:var(--text-3)}.mx-fc a{cursor:pointer;max-width:200px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.mx-fc button svg{width:12px;height:12px}.mx-meter{width:100%;height:4px;border-radius:9px;background:var(--rim);overflow:hidden}.mx-meter i{display:block;height:100%;background:var(--lumen)}.mx-kit{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-top:10px}.mx-kit .mono{margin-left:auto;font-size:11px;color:var(--text-3)}.mx-ov{position:fixed;inset:0;z-index:100000;background:rgba(0,0,0,.75);display:grid;place-items:center;padding:16px}.mx-ovc{background:var(--void);color:var(--text);border:1px solid var(--rim-hi);border-radius:18px;padding:18px;width:min(720px,100%);max-height:90vh;overflow:auto;display:flex;flex-direction:column;gap:10px;word-break:break-word}.mx-ovc img,.mx-ovc video{max-width:100%;max-height:60vh;margin:auto}.mx-ovc audio{width:100%}.mx-ovc iframe{width:100%;height:60vh;border:0;background:#fff}.mx-ovc pre{white-space:pre-wrap;max-height:55vh;overflow:auto;font:12px var(--mono)}';document.head.appendChild(kst);
Object.assign(window,{mxDl,mxView,mxDlAll});

/* ── productivity pack v3.3 (20 features, saved in this browser) ── */
function G(k){return J('asaxMail'+k,{})}function P(k,v){LSset('asaxMail'+k,v)}
function mxHas(k,id){return !!G(k)[id]}
function flip(k,id){const o=G(k),on=!o[id];if(on)o[id]=1;else delete o[id];P(k,o);ok(on?'Added':'Removed');paint()}
const sender=i=>(peer(i.peer).addr||'').toLowerCase();
function mxMarks(i){const l=G('Lbl')[i.id];return (i.box==='in'&&mxHas('Vip',sender(i))?'<span class="mx-ad">VIP</span> ':'')+(l?'<span class="mx-ad">'+esc(l)+'</span> ':'')+(G('Notes')[i.id]?'✎ ':'')}
const _vis=vis;vis=()=>{let v=_vis().filter(i=>!(MS.box==='in'&&mxHas('Blk',sender(i))));const l=G('Lbl');if(MS.lbl)v=v.filter(i=>l[i.id]===MS.lbl);const pin=G('Pins');return v.sort((a,b)=>(pin[b.id]?1:0)-(pin[a.id]?1:0))};
function menu(title,rows,note){const m=modal(`<div class="mx-ch"><div><span class="mono">ASAX MAIL</span><h2>${esc(title)}</h2></div><button class="mx-x">${I.x}</button></div>${note||''}<div class="mx-menu">${rows.map((r,i)=>`<button class="btn" data-i="${i}">${esc(r[0])}</button>`).join('')}</div>`);
 m.querySelector('.mx-x').onclick=closeModal;m.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{closeModal();setTimeout(()=>rows[+b.dataset.i][1](),30)})}
const ask=(q,d)=>{const v=prompt(q,d||'');return v==null?null:v.trim()};
function plain(c){if(mxMeta(c).lock&&MS.dec[c.id]==null){bad('Unlock this message first');return null}return String(MS.dec[c.id]!=null?MS.dec[c.id]:c.body||'')}
function addTask(t,at,id){const L=J('asaxMailTasks',[]);L.push({t:t.slice(0,150),at:at||0,id:id||''});P('Tasks',L.slice(-100));ok('Saved to your to-do list')}
function mxTools(){const c=MS.cur;if(!c)return;const a=sender(c),out=c.box!=='in',rows=[
 [mxHas('Pins',c.id)?'Unpin':'Pin to top',()=>flip('Pins',c.id)],
 ['Set label',()=>{const o=G('Lbl'),v=ask('Label (leave empty to remove)',o[c.id]);if(v==null)return;if(v)o[c.id]=v.slice(0,20);else delete o[c.id];P('Lbl',o);paint()}],
 ['Private note',()=>{const o=G('Notes'),v=ask('Note (only you see it)',o[c.id]);if(v==null)return;if(v)o[c.id]=v.slice(0,500);else delete o[c.id];P('Notes',o);paint()}],
 ['Remind me to follow up',()=>{const d=+ask('Remind me in how many days?','2');if(d>0)addTask('Follow up: '+(c.subject||'(no subject)'),Date.now()+d*864e5,c.id)}],
 ['Add to to-do list',()=>{const v=ask('Task',c.subject);if(v)addTask(v,0,c.id)}],
 ['Read aloud / stop',()=>{const y=window.speechSynthesis;if(!y)return bad('Not supported here');if(y.speaking)return y.cancel();const t=plain(c);if(t!=null)y.speak(new SpeechSynthesisUtterance(((c.subject||'')+'. '+t).slice(0,4000)))}],
 ['Translate',()=>{const t=plain(c);if(t!=null&&confirm('This sends the message text to Google Translate. Continue?'))window.open('https://translate.google.com/?sl=auto&tl='+(navigator.language||'en').slice(0,2)+'&text='+encodeURIComponent(t.slice(0,1500)),'_blank','noopener,noreferrer')}],
 ['Copy message text',()=>{const t=plain(c);if(t!=null)mxCopy(t)}],
 ['List all links',()=>{const u=msgUrls(c);menu('Links in message',u.map(x=>[x.slice(0,80),()=>mxLink(x,x)]),u.length?'':'<p class="sub">No links found.</p>')}],
 ['Add to calendar',()=>{const v=ask('Date and time (YYYY-MM-DD HH:MM)');if(!v)return;const d=new Date(v.replace(' ','T'));if(isNaN(d))return bad('Could not read that date');const f=x=>x.toISOString().replace(/[-:]|\.\d{3}/g,'');save(new Blob([['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//ASAX//MAIL//EN','BEGIN:VEVENT','UID:'+c.id+'@'+MS.domain,'DTSTAMP:'+f(new Date()),'DTSTART:'+f(d),'DTEND:'+f(new Date(+d+36e5)),'SUMMARY:'+hv(c.subject||'Event').replace(/([,;\\])/g,'\\$1'),'END:VEVENT','END:VCALENDAR'].join('\r\n')],{type:'text/calendar'}),'event.ics')}]];
 if(!out&&a)rows.push([mxHas('Vip',a)?'Remove VIP':'Mark sender as VIP',()=>flip('Vip',a)],[mxHas('Blk',a)?'Unblock sender':'Block sender (hide from inbox)',()=>flip('Blk',a)],['Select all from this sender',()=>{MS.chk={};vis().forEach(i=>{if(sender(i)===a)MS.chk[i.id]=1});mxBack()}]);
 const n=G('Notes')[c.id];menu('Message tools',rows,n?'<div class="mx-note">✎ '+esc(n)+'</div>':'')}
function tasks(){const L=J('asaxMailTasks',[]);menu('To-do and follow-ups',L.map((x,i)=>['✓ '+x.t+(x.at?' · '+new Date(x.at).toLocaleDateString():''),()=>{L.splice(i,1);P('Tasks',L);tasks()}]),'<p class="sub">'+(L.length?'Tap an item to mark it done.':'Nothing to do.')+'</p>')}
function insights(){const v=MS.items,n={};v.forEach(i=>{if(i.box==='in'){const a=sender(i);n[a]=(n[a]||0)+1}});const top=Object.entries(n).sort((a,b)=>b[1]-a[1]).slice(0,5);
 menu('Inbox insights',top.map(([a,c])=>[a+' · '+c,()=>{MS.q='from:'+a;paint()}]),`<p class="sub">This folder: ${v.length} messages · ${v.filter(i=>!i.read&&i.box==='in').length} unread · ${v.filter(i=>i.na).length} with files · ${v.filter(i=>Date.now()-i.at<6048e5).length} in the last 7 days. Top senders:</p>`)}
function csv(){const q=x=>{x=String(x==null?'':x);return '"'+(/^[=+\-@]/.test(x)?"'":'')+x.replace(/"/g,'""')+'"'};save(new Blob(['\ufeffDate,Contact,Subject,Files\r\n'+vis().map(i=>[new Date(i.at).toISOString(),i.peer,i.subject,i.na||0].map(q).join(',')).join('\r\n')],{type:'text/csv'}),'mail-'+MS.box+'.csv')}
const KEYS=['Sig','Tpl','Ct','Pins','Lbl','Notes','Vip','Blk','Tasks','Grp'];
function backup(){const o={};KEYS.forEach(k=>{const v=J('asaxMail'+k,null);if(v!=null)o[k]=v});save(new Blob([JSON.stringify(o)],{type:'application/json'}),'asax-mail-backup.json')}
function restore(){const f=document.createElement('input');f.type='file';f.accept='.json';f.onchange=async()=>{try{const o=JSON.parse(await f.files[0].text());if(!confirm('Replace your saved mail settings with this backup?'))return;KEYS.forEach(k=>{if(o[k]!=null)P(k,o[k])});ok('Restored');paint()}catch(e){bad('That is not a valid backup')}};f.click()}
const applySize=()=>{let e=document.getElementById('mxSize');if(!e){e=document.createElement('style');e.id='mxSize';document.head.appendChild(e)}e.textContent='.mx-body{font-size:'+(+J('asaxMailSize',15)||15)+'px}'};applySize();
function mailbox(){const ls=[...new Set(Object.values(G('Lbl')))];menu('Mailbox tools',[['To-do and follow-ups',tasks],['Inbox insights',insights],['Export this list to CSV',csv],['Back up my settings',backup],['Restore a backup',restore],
 ['Text size',()=>{const v=+ask('Text size for plain messages (12–24)',String(J('asaxMailSize',15)));if(v>=12&&v<=24){P('Size',v);applySize()}}],
 ['Show all labels',()=>{MS.lbl='';paint()}],...ls.map(l=>['Label: '+l,()=>{MS.lbl=l;paint()}]),
 ['Blocked senders',()=>{const b=Object.keys(G('Blk'));menu('Blocked senders',b.map(a=>['Unblock '+a,()=>flip('Blk',a)]),b.length?'':'<p class="sub">No one is blocked.</p>')}]])}
const _rdB=reader;reader=function(){const h=_rdB(),c=MS.cur;if(!c)return h;const n=G('Notes')[c.id];return h.replace('<div class="mx-meta">','<div class="mx-kit"><button class="btn mini" onclick="mxTools()">Message tools</button>'+(n?'<span class="mono">✎ '+esc(n)+'</span>':'')+'</div><div class="mx-meta">')};
const _lbB=liveBar;liveBar=function(){return _lbB().replace(/<\/div>$/,'<button class="mx-lv" onclick="mxMailbox()">Tools</button></div>')};
const _pal=palCmds;palCmds=function(){const k=_pal();k.push({l:'Mailbox tools',f:mailbox,h:''});if(MS.cur)k.push({l:'Message tools',f:mxTools,h:''});return k};
setInterval(()=>{if(!allowed())return;const L=J('asaxMailTasks',[]);let hit=false;L.forEach(x=>{if(x.at&&!x.done&&x.at<=Date.now()){x.done=hit=true;island('info','Follow-up due',x.t)}});if(hit)P('Tasks',L)},30000);
function mxPlus(k){const card=k.card,row=card.querySelector('.mx-kit');if(!row)return;const bo=k.bo,changed=()=>{bo.dispatchEvent(new Event('input'));k.touch()};
 const btn=(t,f)=>{const b=document.createElement('button');b.type='button';b.className='btn mini';b.textContent=t;b.onclick=f;row.insertBefore(b,row.querySelector('[data-k="wc"]'))};
 btn('Find & replace',()=>{const a=ask('Find');if(!a)return;const r=prompt('Replace with','');if(r==null)return;bo.value=bo.value.split(a).join(r);changed()});
 btn('Tidy text',()=>{bo.value=bo.value.replace(/[ \t]+$/gm,'').replace(/(\S)[ \t]{2,}/g,'$1 ').replace(/\n{3,}/g,'\n\n').replace(/(^|[.!?]\s+)([a-z])/g,(m,a,b)=>a+b.toUpperCase());changed()});
 btn('Groups',()=>{const g=G('Grp'),ti=card.querySelector('#mxTi');menu_inline(g,ti)});
 function menu_inline(g,ti){const n=ask('Type a group name to add it'+(Object.keys(g).length?' ('+Object.keys(g).join(', ')+')':'')+'. A new name saves the current recipients.');if(!n)return;const key=n.toLowerCase();
  if(g[key]){ti.value=g[key].join(', ')+' ';ti.onblur()}else if(k.rc.length){g[key]=k.rc.slice();P('Grp',g);ok('Group saved',n)}else bad('Add recipients first to save a group')}
 setTimeout(()=>{const s=card.querySelector('#mxS');if(!s)return;
  s.addEventListener('click',e=>{if(/^Undo/.test(s.textContent))return;const su=card.querySelector('#mxSu'),known=ctList().map(x=>x[0]),fresh=k.rc.filter(a=>okAddr(a)&&!isInt(a)&&known.indexOf(a)<0),w=[];
   if(su&&!su.value.trim())w.push('There is no subject.');if(fresh.length)w.push('First time writing to: '+fresh.join(', '));if(w.length&&!confirm(w.join('\n')+'\n\nSend anyway?'))e.stopImmediatePropagation()},true);
  card.onkeydown=e=>{if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();s.click()}}},0)}
const st3=document.createElement('style');st3.textContent='.mx-menu{display:flex;flex-direction:column;gap:6px}.mx-menu .btn{justify-content:flex-start;text-align:left;word-break:break-all}';document.head.appendChild(st3);
Object.assign(window,{mxTools,mxMailbox:mailbox});

/* ── power pack v3.4 (60 features) ── */
function pop(title,rows,text){const o=document.createElement('div');o.className='mx-ov';
 o.innerHTML=`<div class="mx-ovc"><b>${esc(title)}</b>${text!=null?'<pre></pre>':''}<div class="mx-grid">${rows.map((r,i)=>`<button class="btn mini" data-i="${i}">${esc(r[0])}</button>`).join('')}<button class="btn mini primary" data-x>Close</button></div></div>`;
 if(text!=null)o.querySelector('pre').textContent=text||'Nothing found.';
 o.onclick=e=>{const b=e.target.closest('button');if(e.target===o||(b&&b.dataset.x!=null))return o.remove();if(b){o.remove();rows[+b.dataset.i][1]()}};document.body.appendChild(o)}
const show=(t,x)=>pop(t,x?[['Copy',()=>mxCopy(x)]]:[],x);
const txt=(t,name,type)=>save(new Blob([t],{type:type||'text/plain'}),name);
const uniq=a=>[...new Set(a||[])].join('\n');
const fname=c=>(c.subject||'message').replace(/[^\w\- ]+/g,'').trim().slice(0,50)||'message';
/* 1–16: text transforms */
const each=f=>t=>t.split('\n').map(f).join('\n'),lines=f=>t=>f(t.split('\n')).join('\n');
const TX=[['UPPERCASE',t=>t.toUpperCase()],['lowercase',t=>t.toLowerCase()],['Title Case',t=>t.toLowerCase().replace(/(^|\s)(\S)/g,(m,a,b)=>a+b.toUpperCase())],
['Sentence case',t=>t.toLowerCase().replace(/(^\s*|[.!?]\s+|\n)([a-z])/g,(m,a,b)=>a+b.toUpperCase()).replace(/\bi\b/g,'I')],
['Bullet list',each(l=>l.trim()?'• '+l:l)],['Numbered list',t=>{let n=0;return each(l=>l.trim()?(++n)+'. '+l:l)(t)}],['Checklist',each(l=>l.trim()?'☐ '+l:l)],
['Quote lines',each(l=>'> '+l)],['Remove quote marks',each(l=>l.replace(/^(>\s?)+/,''))],['Sort lines',lines(a=>a.sort((x,y)=>x.localeCompare(y)))],
['Remove duplicate lines',lines(a=>a.filter((l,i)=>!l.trim()||a.indexOf(l)===i))],['Remove blank lines',lines(a=>a.filter(l=>l.trim()))],
['Join into one paragraph',t=>t.replace(/\s*\n\s*/g,' ').trim()],['Wrap long lines',each(l=>l.replace(/(.{1,72})(\s+|$)/g,'$1\n').replace(/\n$/,''))],
['Line up comma columns',t=>{const r=t.split('\n').map(l=>l.split(',').map(x=>x.trim())),w=[];r.forEach(c=>c.forEach((x,i)=>{w[i]=Math.max(w[i]||0,x.length)}));return r.map(c=>c.map((x,i)=>x.padEnd(w[i])).join('  ').trimEnd()).join('\n')}],
['Remove link trackers',t=>t.replace(/([?&])(utm_\w+|fbclid|gclid|mc_eid|igshid)=[^&\s#]*/g,'$1').replace(/([?&])&+/g,'$1').replace(/[?&](?=\s|#|$)/g,'')]];
let undoText=null;
/* 17–28: inserts and draft actions */
function mxWrite(k){const row=k.card.querySelector('.mx-kit'),bo=k.bo;if(!row)return;
 const set=v=>{undoText=bo.value;bo.value=v;bo.dispatchEvent(new Event('input'));k.touch()};
 const change=f=>{let a=bo.selectionStart,b=bo.selectionEnd;if(a===b){a=0;b=bo.value.length}set(bo.value.slice(0,a)+f(bo.value.slice(a,b))+bo.value.slice(b))};
 const put=t=>{const a=bo.selectionStart;set(bo.value.slice(0,a)+t+bo.value.slice(bo.selectionEnd))};
 const hour=new Date().getHours(),day=d=>d.toLocaleDateString(undefined,{weekday:'long',day:'numeric',month:'long'});
 const rows=[...TX.map(x=>[x[0],()=>change(x[1])]),
 ['Insert date and time',()=>put(new Date().toLocaleString())],['Insert greeting',()=>put('Good '+(hour<12?'morning':hour<17?'afternoon':'evening')+',\n\n')],
 ['Insert sign-off',()=>put('\n\nKind regards,\n'+((ME&&ME.firstName)||''))],
 ['Propose meeting times',()=>{const d=new Date(),out=[];while(out.length<3){d.setDate(d.getDate()+1);if(d.getDay()%6)out.push('• '+day(d)+', 10:00 or 14:00')}put('Would any of these work?\n'+out.join('\n')+'\n')}],
 ['Total the numbers',()=>{const a=bo.value.slice(bo.selectionStart,bo.selectionEnd),n=(a.replace(/,(?=\d{3})/g,'').match(/-?\d+(\.\d+)?/g)||[]).map(Number);if(!n.length)return bad('Select some numbers first');bo.selectionStart=bo.selectionEnd;put('\nTotal: '+(+n.reduce((x,y)=>x+y,0).toFixed(2)))}],
 ['Save this version',()=>{const v=J('asaxMailVer',[]);v.push({at:Date.now(),t:bo.value});P('Ver',v.slice(-8));ok('Version saved')}],
 ['Restore a version',()=>{const v=J('asaxMailVer',[]).reverse();pop('Saved versions',v.map(x=>[new Date(x.at).toLocaleString()+' · '+x.t.slice(0,30),()=>set(x.t)]),v.length?null:'')}],
 ['Undo last tool',()=>{if(undoText!=null)set(undoText)}],
 ['Check my writing',()=>{const t=bo.value,w=[];const d=t.match(/\b(\w+)\s+\1\b/gi);if(d)w.push('Repeated words: '+d.join(', '));t.split(/[.!?\n]+/).forEach(x=>{if(x.trim().split(/\s+/).length>30)w.push('Long sentence: '+x.trim().slice(0,60)+'…')});if((t.match(/!/g)||[]).length>3)w.push('Many exclamation marks.');if(/\b[A-Z]{5,}(\s+[A-Z]{3,})+\b/.test(t))w.push('ALL CAPS can read as shouting.');show('Writing check',w.join('\n')||'No issues spotted.')}],
 ['Copy draft',()=>mxCopy(bo.value)],['Download draft',()=>txt(bo.value,'draft.txt')],
 ['Import a text file',()=>{const f=document.createElement('input');f.type='file';f.accept='.txt,.md,.csv,.log';f.onchange=async()=>{if(f.files[0])put((await f.files[0].text()).slice(0,20000))};f.click()}]];
 const b=document.createElement('button');b.type='button';b.className='btn mini';b.textContent='Writing tools';b.onclick=()=>pop('Writing tools (selection, or whole message)',rows);row.prepend(b)}
/* 29–42: message actions */
function mxRead(){const c=MS.cur;if(!c)return;const sel=String(window.getSelection()||'').trim(),p=peer(c.peer),a=p.addr||'',T=()=>plain(c);
 const find=(title,re)=>()=>{const t=T();if(t!=null)show(title,uniq(t.match(re)))};
 pop('Read and save',[['Find email addresses',find('Email addresses',/[\w.+-]+@[\w-]+(\.[\w-]+)+/g)],['Find phone numbers',find('Phone numbers',/\+?\d[\d ()-]{7,}\d/g)],
 ['Find money amounts',find('Amounts',/(KES|KSh|Ksh|USD|EUR|GBP|\$|€|£)\s?\d[\d,]*(\.\d+)?/g)],['Find dates',find('Dates',/\b(\d{1,2}[\/.-]\d{1,2}[\/.-]\d{2,4}|\d{4}-\d\d-\d\d|\d{1,2}(st|nd|rd|th)? (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\w*( \d{4})?)\b/gi)],
 ['Message stats',()=>{const t=T();if(t==null)return;const w=(t.match(/\S+/g)||[]).length;show('Stats',w+' words\n'+t.length+' characters\n'+Math.ceil(w/200)+' min read\n'+msgUrls(c).length+' links\n'+(c.att||[]).length+' files')}],
 ['Same conversation',()=>{const n=x=>String(x||'').replace(/^((re|fwd?):\s*)+/i,'').toLowerCase(),L=MS.items.filter(i=>n(i.subject)===n(c.subject));pop('Same subject in this folder',L.map(i=>[tm(i.at)+' · '+who(i),()=>mxOpen(i.id)]))}],
 ['Reply quoting selection',()=>{if(!sel)return bad('Highlight some text first');mxReply();const bo=$('#mxBo');if(bo){bo.value=sel.replace(/^/gm,'> ')+'\n\n'+bo.value;bo.dispatchEvent(new Event('input'))}}],
 ['Save sender to contacts',()=>{ctSave([a]);ok('Contact saved',a)}],['Download contact card',()=>txt('BEGIN:VCARD\r\nVERSION:3.0\r\nFN:'+hv(p.name||a)+'\r\nEMAIL:'+hv(a)+'\r\nEND:VCARD','contact.vcf','text/vcard')],
 ['Save as text file',()=>{const t=T();if(t!=null)txt(c.subject+'\n'+c.peer+'\n'+new Date(c.at).toLocaleString()+'\n\n'+t,fname(c)+'.txt')}],
 ['Share',()=>{const t=T();if(t==null)return;if(navigator.share)navigator.share({title:c.subject,text:t.slice(0,4000)}).catch(()=>{});else mxCopy(t)}],
 ['Key points',()=>{const t=T();if(t==null)return;const k=t.split(/(?<=[.!?])\s+|\n+/).filter(x=>x.length>20&&/\?|\d|please|deadline|due|urgent|confirm|need|must|asap/i.test(x));show('Likely key lines',k.slice(0,8).join('\n\n'))}],
 ['Large reading view',()=>{const t=T();if(t!=null){pop(c.subject||'Message',[],t);const e=document.querySelector('.mx-ov:last-child pre');e.style.cssText='font:19px/1.8 var(--sans);max-height:70vh'}}],
 ['Keep a copy in this browser',()=>{const m=mxMeta(c);if(m.lock||m.exp)return bad('Locked or expiring messages cannot be copied');const L=J('asaxMailOffline',[]).filter(x=>x.id!==c.id);L.unshift({id:c.id,s:c.subject||'(no subject)',t:String(c.body||'').slice(0,8000)});P('Offline',L.slice(0,30));ok('Copy kept')}]])}
/* 43–60: sorting, views, selection, contacts, display */
const VIEWS={'Today':i=>Date.now()-i.at<864e5,'Last 7 days':i=>Date.now()-i.at<6048e5,'VIP only':i=>mxHas('Vip',sender(i)),'Pinned only':i=>mxHas('Pins',i.id),'With my notes':i=>mxHas('Notes',i.id),'External senders':i=>!isInt(peer(i.peer).addr)};
const SORTS={'Oldest first':(a,b)=>a.at-b.at,'By sender':(a,b)=>String(who(a)).localeCompare(String(who(b))),'Most files first':(a,b)=>(b.na||0)-(a.na||0)};
const _vis2=vis;vis=()=>{let v=_vis2();if(VIEWS[MS.view])v=v.filter(VIEWS[MS.view]);return SORTS[MS.sort]?v.slice().sort(SORTS[MS.sort]):v};
const pick=f=>()=>{MS.chk={};vis().forEach(i=>{if(f(i))MS.chk[i.id]=1});paint()};
function display(){const d=G('Disp');let e=document.getElementById('mxDisp');if(!e){e=document.createElement('style');e.id='mxDisp';document.head.appendChild(e)}
 e.textContent=(d.compact?'.mx-i{padding-top:4px;padding-bottom:4px}.mx-i .mx-av{display:none}':'')+(d.noprev?'.mx-p{display:none}':'')+(d.blur?'.mx-s,.mx-p,.mx-t b,.mx-body,.mx-rb h2,.mx-fr{filter:blur(5px)}.mx-i:hover *,.mx-body:hover,.mx-rb h2:hover,.mx-fr:hover{filter:none}':'')}
display();
const toggle=k=>()=>{const d=G('Disp');d[k]=!d[k];P('Disp',d);display()};
function mxViews(){pop('Views and tools'+(MS.view||MS.sort?' · '+[MS.view,MS.sort].filter(Boolean).join(', '):''),[
 ...Object.keys(VIEWS).map(n=>[n,()=>{MS.view=n;paint()}]),...Object.keys(SORTS).map(n=>[n,()=>{MS.sort=n;paint()}]),['Clear view and sort',()=>{MS.view=MS.sort='';paint()}],
 ['Select unread',pick(i=>!i.read&&i.box==='in')],['Select older than 30 days',pick(i=>Date.now()-i.at>2592e6)],['Invert selection',pick(((o)=>i=>!o[i.id])(Object.assign({},MS.chk)))],
 ['Export contacts CSV',()=>txt('Email,Name\r\n'+ctList().map(x=>x.map(v=>'"'+String(v).replace(/^[=+\-@]/,"'$&").replace(/"/g,'""')+'"').join(',')).join('\r\n'),'contacts.csv','text/csv')],
 ['Export contacts vCard',()=>txt(ctList().map(x=>'BEGIN:VCARD\r\nVERSION:3.0\r\nFN:'+hv(x[1]||x[0])+'\r\nEMAIL:'+hv(x[0])+'\r\nEND:VCARD').join('\r\n'),'contacts.vcf','text/vcard')],
 ['Import contacts',()=>{const f=document.createElement('input');f.type='file';f.accept='.csv,.vcf,.txt';f.onchange=async()=>{if(!f.files[0])return;const e=(await f.files[0].text()).match(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g)||[];ctSave(e);ok('Contacts imported',e.length+' addresses found')};f.click()}],
 ['Compact list on/off',toggle('compact')],['Message previews on/off',toggle('noprev')],['Privacy blur on/off',toggle('blur')],
 ['Saved copies',()=>pop('Copies in this browser',J('asaxMailOffline',[]).map(x=>[x.s.slice(0,50),()=>show(x.s,x.t)]))]])}
KEYS.push('Disp','Ver','Offline');
const _rdC=reader;reader=function(){return _rdC().replace('>Message tools</button>','>Message tools</button><button class="btn mini" onclick="mxRead()">Read and save</button>')};
const _lbC=liveBar;liveBar=function(){return _lbC().replace(/<\/div>$/,'<button class="mx-lv" onclick="mxViews()">Views</button></div>')};
const st4=document.createElement('style');st4.textContent='.mx-grid{display:flex;flex-wrap:wrap;gap:6px}';document.head.appendChild(st4);
Object.assign(window,{mxRead,mxViews});

/* ── v3.5: one-tap codes, summaries, 70 features ── */
function otpOf(s){s=String(s||'').slice(0,4000);const m=/\b(?:code|otp|pin|passcode|verification)\b[^\d\n]{0,40}?(?:\n\s*)?(?<!\d)(\d{3}[ -]\d{3}|\d{4,8})(?!\d)/i.exec(s)||/(?<![\d.])(\d{4,8})(?![\d.])[^\n]{0,30}\bis (?:your|the)\b/i.exec(s);const c=m?m[1].replace(/\D/g,''):'';return /^(19|20)\d\d$/.test(c)?'':c}
const codeOf=i=>i.box!=='in'?'':/^\d{4,8}$/.test(i.code||'')?i.code:otpOf(i.subject+'\n'+(i.preview||''));
findCode=c=>c.box==='in'?otpOf(c.subject+'\n'+c.body):'';
const hidden=()=>G('Disp').hide,codeBtn=(c,cls)=>`<button class="${cls}" onclick="event.stopPropagation();mxCopy('${c}')" title="Copy code">${hidden()?'••••••':c} ⧉</button>`;
const _marks=mxMarks;mxMarks=function(i){const c=codeOf(i);return (c?codeBtn(c,'mx-code')+' ':'')+_marks(i)};
const _list=list;list=function(v){const i=MS.box==='in'&&v.find(x=>Date.now()-x.at<9e5&&codeOf(x));return (i?`<div class="mx-otp"><span>Latest code · ${esc(who(i))} · ${tm(i.at)}</span>${codeBtn(codeOf(i),'mx-big')}</div>`:'')+_list(v)};
/* on-device summary: picks the most important sentences */
function summ(t,n){t=String(t||'').replace(/\[asax:[^\]]*\]/g,'').replace(/^>.*$/gm,'').replace(/https?:\/\/\S+/g,'').split(/\n-- ?\n/)[0];const S=t.split(/(?<=[.!?])\s+|\n+/).map(x=>x.trim()).filter(x=>x.length>25&&!/unsubscribe|all rights reserved/i.test(x)),f={},W=x=>x.toLowerCase().match(/[a-z]{4,}/g)||[];S.forEach(x=>W(x).forEach(w=>f[w]=(f[w]||0)+1));
 return S.map((x,i)=>[i,x,W(x).reduce((a,w)=>a+f[w],0)/(W(x).length+3)+(/please|deadline|due|urgent|confirm|need|must|meeting|payment|\d/i.test(x)?2:0)+(i?0:1.5)]).sort((a,b)=>b[2]-a[2]).slice(0,n||3).sort((a,b)=>a[0]-b[0]).map(x=>x[1])}
const bodyOf=c=>{const m=mxMeta(c);if(m.exp&&m.exp<Date.now())return null;return m.lock?MS.dec[c.id]:c.body},copied={};
const _rdD=reader;reader=function(){let h=_rdD();const c=MS.cur;if(!c)return h;const t=bodyOf(c),code=t!=null&&c.box==='in'?otpOf(c.subject+'\n'+t):'';let x='';
 if(code){x+=`<div class="mx-otp"><span>Verification code</span>${codeBtn(code,'mx-big')}</div>`;if(G('Disp').auto&&!copied[c.id]&&navigator.clipboard){copied[c.id]=1;navigator.clipboard.writeText(code).then(()=>ok('Code copied',code)).catch(()=>{})}}
 if(t&&String(t).length>500){const k=summ(t,3);if(k.length)x+='<div class="mx-sum"><b>Summary</b><ul>'+k.map(y=>'<li>'+esc(y.slice(0,220))+'</li>').join('')+'</ul></div>'}
 return h.replace('<div class="mx-meta">',()=>x+'<div class="mx-kit"><button class="btn mini" onclick="mxBoxTools()">Toolbox</button></div><div class="mx-meta">')};
/* message toolbox */
function mxBoxTools(){const c=MS.cur;if(!c)return;const sel=String(window.getSelection()||'').trim(),a=peer(c.peer).addr,T=()=>plain(c),run=f=>()=>{const t=T();if(t!=null)f(t)};
 const find=(n,re)=>['Find '+n,run(t=>show(n,uniq(t.match(re))))],lines=(n,re)=>[n,run(t=>show(n,uniq(t.split(/(?<=[.!?])\s+|\n+/).filter(x=>re.test(x)))))];
 const pickSel=(n,url)=>[n,()=>{if(!sel)return bad('Highlight some text first');if(confirm('Open an outside site with the highlighted text?'))window.open(url(encodeURIComponent(sel)),'_blank','noopener,noreferrer')}];
 pop('Toolbox',[
 find('reference and invoice numbers',/\b(ref|reference|invoice|inv|order|ticket|account|acc)\b[\s.#:no-]*[A-Z0-9-]*\d[A-Z0-9-]*/gi),find('M-Pesa codes',/\b(?=[A-Z0-9]*\d)(?=[A-Z0-9]*[A-Z])[A-Z0-9]{10}\b/g),find('meeting links',/https:\/\/[\w.-]*(zoom\.us|meet\.google|teams\.microsoft|teams\.live|webex)[^\s<>")]*/gi),find('times',/\b([01]?\d|2[0-3]):[0-5]\d(\s?[ap]m)?\b|\b(1[0-2]|[1-9])\s?[ap]m\b/gi),find('percentages',/\d+(\.\d+)?\s?%/g),find('IP addresses',/\b(\d{1,3}\.){3}\d{1,3}\b/g),find('hashtags',/#[A-Za-z]\w+/g),
 lines('Questions asked',/\?$/),lines('Action items',/\b(please|kindly|can you|could you|need you|make sure|remember to)\b/i),lines('Deadlines',/\b(deadline|due|by (mon|tue|wed|thu|fri|sat|sun|tomorrow|today|\d)|before|expires?)\b/i),
 ['Total the amounts',run(t=>{const by={};(t.match(/(KES|KSh|USD|EUR|GBP|\$|€|£)\s?\d[\d,]*(\.\d+)?/gi)||[]).forEach(m=>{const u=m.match(/^\D+/)[0].trim().toUpperCase();by[u]=(by[u]||0)+Number(m.replace(/[^\d.]/g,''))});show('Totals',Object.entries(by).map(([u,v])=>u+' '+v.toLocaleString()).join('\n'))})],
 ['Tone check',run(t=>show('Tone',[/urgent|immediately|asap|final notice/i.test(t)&&'Urgent',/thank|appreciate|great|glad/i.test(t)&&'Friendly',/sorry|apolog/i.test(t)&&'Apologetic',/disappointed|complain|unacceptable|angry/i.test(t)&&'Unhappy'].filter(Boolean).join(', ')||'Neutral'))],
 ['Scam check',run(t=>{const w=linkWarn(c);[[/password|pin|otp/i,/send|share|reply with/i,'Asks you to share a secret'],[/won|prize|lottery|inheritance/i,/claim|fee/i,'Prize or fee bait'],[/suspend|locked|final/i,/click|verify/i,'Pressure to click']].forEach(r=>{if(r[0].test(t)&&r[1].test(t))w.push(r[2])});show('Scam check',w.join('\n')||'No common warning signs found. This does not prove it is safe.')})],
 ['Sender history',()=>{const L=MS.items.filter(i=>sender(i)===a.toLowerCase());show(a,L.length+' messages in this folder\n'+L.filter(i=>!i.read).length+' unread\n'+L.filter(i=>i.na).length+' with files')}],
 ['Top words',run(t=>{const f={};(t.toLowerCase().match(/[a-z]{5,}/g)||[]).forEach(w=>f[w]=(f[w]||0)+1);show('Top words',Object.entries(f).sort((x,y)=>y[1]-x[1]).slice(0,10).map(x=>x.join(' × ')).join('\n'))})],
 ['Reading level',run(t=>{const n=(t.match(/\S+/g)||[]).length/Math.max(1,(t.match(/[.!?]+/g)||[]).length);show('Reading level',(n<15?'Easy':n<25?'Moderate':'Dense')+' · about '+Math.round(n)+' words per sentence')})],
 ['Does it need a reply?',run(t=>show('Reply check',/\?|please (reply|confirm|respond)|let me know|rsvp/i.test(t)?'Yes, it asks for a response.':'No clear request for a reply.'))],
 ['Short summary',run(t=>show('Short summary',summ(t,1).join('')))],['Summary as bullets',run(t=>show('Summary',summ(t,6).map(x=>'• '+x).join('\n')))],
 ['Copy subject',()=>mxCopy(c.subject||'')],['Copy sender address',()=>mxCopy(a)],['Copy with headers',run(t=>mxCopy('From: '+c.peer+'\nSubject: '+c.subject+'\nDate: '+new Date(c.at).toLocaleString()+'\n\n'+t))],['Copy as quote',run(t=>mxCopy(t.replace(/^/gm,'> ')))],
 pickSel('Search the web for selection',q=>'https://www.google.com/search?q='+q),pickSel('Show selection on a map',q=>'https://www.google.com/maps/search/'+q),pickSel('Define selection',q=>'https://www.google.com/search?q=define+'+q),
 ['Call selected number',()=>{const n=sel.replace(/[^\d+]/g,'');n.length>6?location.href='tel:'+n:bad('Highlight a phone number first')}],
 ['WhatsApp selected number',()=>{const n=sel.replace(/\D/g,'').replace(/^0/,'254');n.length>8?window.open('https://wa.me/'+n,'_blank','noopener,noreferrer'):bad('Highlight a phone number first')}],
 ['Show code very large',run(t=>{const k=otpOf(c.subject+'\n'+t);k?show('Code',k.split('').join('  ')):bad('No code found')})]])}
/* more writing transforms (shown under Writing tools) */
const sub=(n,re,v)=>TX.push([n,t=>t.replace(re,v)]),map=(n,o)=>TX.push([n,t=>t.replace(new RegExp('\\b('+Object.keys(o).join('|')+')\\b','gi'),m=>{const r=o[m.toLowerCase()];return m[0]===m[0].toUpperCase()?r.charAt(0).toUpperCase()+r.slice(1):r})]);
sub('Indent',/^/gm,'    ');sub('Outdent',/^( {1,4}|\t)/gm,'');sub('Remove emojis',/\p{Extended_Pictographic}\uFE0F?/gu,'');TX.push(['Straight quotes',t=>t.replace(/[\u2018\u2019]/g,"'").replace(/[\u201C\u201D]/g,'"')]);
map('Expand contractions',{"can't":'cannot',"won't":'will not',"don't":'do not',"i'm":'I am',"it's":'it is',"we're":'we are',"you're":'you are',"didn't":'did not',"isn't":'is not'});
sub('Remove filler words',/\b(just|really|actually|basically|literally|very)\b ?/gi,'');map('Fix common typos',{teh:'the',recieve:'receive',seperate:'separate',definately:'definitely',occured:'occurred',untill:'until',adress:'address'});
map('Softer wording',{'you must':'could you please','i want':'I would like','asap':'as soon as you can','you failed':'it did not work'});
TX.push(['Summarise my text',t=>summ(t,3).join(' ')||t],['Greet recipient by name',t=>{const r=document.querySelector('.mx-comp .mx-rcp'),n=r?r.textContent.split('@')[0].split(/[._\d-]/)[0]:'';return 'Hi '+(n?n.charAt(0).toUpperCase()+n.slice(1):'there')+',\n\n'+t}],['Add a P.S.',t=>t+'\n\nP.S. '],['Add an agenda',t=>t+'\n\nAgenda:\n1. \n2. \n3. ']);
sub('Add 16% VAT to amounts',/\d[\d,]*(\.\d+)?/g,m=>(+m.replace(/,/g,'')*1.16).toFixed(2));sub('Thousands separators',/\b\d{4,}\b/g,m=>(+m).toLocaleString('en-US'));
TX.push(['Commas to list',t=>t.split(/\s*,\s*/).map(x=>'• '+x).join('\n')],['One sentence per line',t=>t.replace(/([.!?])\s+/g,'$1\n')]);
/* more views, sorts and mailbox tools */
const has=re=>i=>re.test(i.subject+' '+(i.preview||''));
Object.assign(VIEWS,{'Codes':codeOf,'Money and receipts':has(/invoice|receipt|payment|paid|KES|KSh|m-?pesa|\$\d/i),'Meetings':has(/meeting|invite|calendar|zoom|schedule/i),'Newsletters':has(/newsletter|unsubscribe|digest|weekly|offer/i),'Needs a reply':i=>i.box==='in'&&has(/\?|let me know|please (reply|confirm)/i)(i),'Sent 3+ days ago':i=>i.box==='out'&&Date.now()-i.at>2592e5});
SORTS['Unread first']=(a,b)=>(a.read?1:0)-(b.read?1:0)||b.at-a.at;
const chosen=()=>{const L=MS.items.filter(i=>MS.chk[i.id]);if(!L.length)bad('Tick some messages first');return L};
const each2=f=>()=>{const L=chosen();if(L.length){f(L);paint()}};
function theme(){const d=G('Disp');let e=document.getElementById('mxTheme');if(!e){e=document.createElement('style');e.id='mxTheme';document.head.appendChild(e)}
 e.textContent=(d.contrast?'.mx-app{--text-2:var(--text);--text-3:var(--text)}':'')+(d.wide?'.mx-app{grid-template-columns:1fr!important}.mx-app .mx-side,.mx-app .mx-l{display:none}':'')+(d.serif?'.mx-body{font-family:Georgia,serif}':'')+(d.airy?'.mx-body{line-height:2.1!important}':'')}
theme();
const flipD=k=>()=>{const d=G('Disp');d[k]=!d[k];P('Disp',d);theme();paint();ok(d[k]?'Turned on':'Turned off')};
let idle=Date.now();['pointermove','keydown','touchstart'].forEach(n=>document.addEventListener(n,()=>{idle=Date.now();document.documentElement.classList.remove('mx-idle')},{passive:true}));
setInterval(()=>{if(G('Disp').idle&&Date.now()-idle>6e4)document.documentElement.classList.add('mx-idle')},5000);
function mxHub(){pop('Toolbox',[
 ['Today’s digest',()=>{const L=MS.items.filter(i=>Date.now()-i.at<864e5);show('Last 24 hours',L.length+' messages, '+L.filter(i=>!i.read).length+' unread\n\n'+L.slice(0,12).map(i=>'• '+who(i)+': '+i.subject).join('\n'))}],
 ['Summarise ticked messages',each2(L=>show('Summary',L.map(i=>'• '+who(i)+' — '+i.subject+'\n  '+(i.preview||'')).join('\n\n')))],
 ['Recent codes',()=>{const L=MS.items.filter(codeOf).slice(0,10);pop('Recent codes',L.map(i=>[(hidden()?'••••':codeOf(i))+' · '+who(i),()=>mxCopy(codeOf(i))]),L.length?null:'')}],
 ['Auto-copy codes on/off',flipD('auto')],['Hide codes on screen on/off',flipD('hide')],
 ['Unread by sender',()=>{const n={};MS.items.forEach(i=>{if(!i.read&&i.box==='in')n[who(i)]=(n[who(i)]||0)+1});show('Unread by sender',Object.entries(n).map(x=>x.join(': ')).join('\n'))}],
 ['Select read messages',pick(i=>i.read)],['Select repeated subjects',()=>{const seen={};pick(i=>{const k=sender(i)+i.subject,r=seen[k];seen[k]=1;return r})()}],
 ['Copy ticked as a list',each2(L=>mxCopy(L.map(i=>tm(i.at)+' · '+who(i)+' · '+i.subject).join('\n')))],
 ['Label ticked',each2(L=>{const v=(prompt('Label for ticked messages')||'').trim().slice(0,20);if(v){const o=G('Lbl');L.forEach(i=>o[i.id]=v);P('Lbl',o)}})],
 ['Pin ticked',each2(L=>{const o=G('Pins');L.forEach(i=>o[i.id]=1);P('Pins',o)})],['Add ticked to to-do',each2(L=>L.forEach(i=>addTask(i.subject||'(no subject)',0,i.id)))],
 ['High contrast on/off',flipD('contrast')],['Reader only on/off',flipD('wide')],['Serif reading font on/off',flipD('serif')],['Roomy line spacing on/off',flipD('airy')],['Blur when idle on/off',flipD('idle')],
 ['What this browser stores',()=>show('Stored here',Object.keys(localStorage).filter(k=>k.startsWith('asaxMail')).map(k=>k.slice(8)+': '+(localStorage[k].length/1024).toFixed(1)+' KB').join('\n'))],
 ['Erase mail data from this browser',()=>{if(confirm('Erase notes, labels, templates, scheduled messages and other saved mail data here?')){Object.keys(localStorage).filter(k=>k.startsWith('asaxMail')).forEach(k=>localStorage.removeItem(k));display();theme();paint();ok('Erased')}}]])}
const _lbD=liveBar;liveBar=function(){return _lbD().replace(/<\/div>$/,'<button class="mx-lv" onclick="mxHub()">Toolbox</button></div>')};
const st5=document.createElement('style');st5.textContent='.mx-code,.mx-big{font:700 11px var(--mono);border:1px solid #7ee2a8;color:#7ee2a8;background:rgba(126,226,168,.1);border-radius:99px;padding:1px 8px;cursor:pointer}.mx-big{font-size:22px;letter-spacing:.12em;padding:6px 16px}.mx-otp{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin:10px 0;padding:10px 12px;border:1px solid var(--rim);border-radius:14px;font-size:12px;color:var(--text-2)}.mx-sum{margin:12px 0;padding:10px 14px;border:1px solid var(--rim);border-radius:14px;font-size:13.5px;line-height:1.6}.mx-sum ul{margin:6px 0 0;padding-left:18px}.mx-idle .mx-l,.mx-idle .mx-r{filter:blur(8px)}';document.head.appendChild(st5);
Object.assign(window,{mxBoxTools,mxHub});

/* ── v4.0 interface: one menu, settings, gestures, quick filters ── */
const onMail=()=>{try{return allowed()&&curView()==='mail'&&!!MS.handle}catch(e){return false}};
const off=()=>document.querySelector('.mx-ov,.modal,.mx-ctx');
/* shortcuts must not fire underneath an open sheet */
window.addEventListener('keydown',e=>{const o=document.querySelector('.mx-ov:last-of-type'),c=document.querySelector('.mx-ctx');if(o||c){if(e.key==='Escape')(c||o).remove();if(!/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)&&e.key!=='Tab'&&e.key!=='Enter'&&e.key!==' ')e.stopPropagation();return}
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'&&onMail()&&!off()){e.preventDefault();e.stopPropagation();openMenu()}},true);
/* 1. one searchable menu that gathers every tool */
function gather(list){const out=[],p=pop,m=menu;let name='';pop=menu=(t,rows)=>{out.push([name,rows])};try{list.forEach(x=>{name=x[0];try{x[1]()}catch(e){}})}finally{pop=p;menu=m}return out}
function openMenu(){const src=[...(MS.cur?[['This message',mxTools],['Read and find',mxRead],['Toolbox',mxBoxTools]]:[]),['Views and sorting',mxViews],['Mailbox',mailbox],['Mailbox actions',mxHub]];
 const g=gather(src);g.unshift(['Quick',[['Compose',()=>mxCompose()],['Settings',settings],['Refresh',()=>mxRefresh()],['Command list',()=>mxPal()],['Keyboard shortcuts',()=>mxHelp()]]]);
 const o=document.createElement('div');o.className='mx-ov';o.innerHTML='<div class="mx-ovc"><input class="mx-find" placeholder="Search every action…" autocomplete="off"><div class="mx-secs">'+g.map((x,i)=>'<section><h4>'+esc(x[0])+'</h4><div class="mx-grid">'+x[1].map((r,j)=>`<button class="btn mini" data-i="${i}" data-j="${j}">${esc(r[0])}</button>`).join('')+'</div></section>').join('')+'</div></div>';
 const q=o.querySelector('.mx-find');q.oninput=()=>{const v=q.value.toLowerCase();o.querySelectorAll('section').forEach(sc=>{let n=0;sc.querySelectorAll('button').forEach(b=>{const hit=b.textContent.toLowerCase().includes(v);b.hidden=!hit;n+=hit});sc.hidden=!n})};
 q.onkeydown=e=>{if(e.key==='Enter'){const b=o.querySelector('.mx-secs button:not([hidden])');if(b)b.click()}};
 o.onclick=e=>{const b=e.target.closest('button');if(e.target===o)return o.remove();if(b){o.remove();setTimeout(g[+b.dataset.i][1][+b.dataset.j][1],30)}};document.body.appendChild(o);if(innerWidth>1000)q.focus()}
const _rdE=reader;reader=function(){return _rdE().replace(/<button class="btn mini" onclick="mx(Tools|Read|BoxTools)\(\)">[^<]*<\/button>/g,'').replace('<div class="mx-meta">',()=>'<div class="mx-kit"><button class="btn mini" onclick="mxMenu()">⋯ Actions</button></div><div class="mx-meta">')};
const _lbE=liveBar;liveBar=function(){return _lbE().replace(/<button class="mx-lv" onclick="mx(Pal|Mailbox|Views|Hub)\(\)"[^>]*>[^<]*<\/button>/g,'').replace(/<\/div>$/,()=>'<button class="mx-lv" onclick="mxMenu()" title="Ctrl+K">Menu</button><button class="mx-lv" onclick="mxSettings()">Settings</button></div>')};
/* 2. settings panel */
function look(){const d=G('Disp');let e=document.getElementById('mxLook');if(!e){e=document.createElement('style');e.id='mxLook';document.head.appendChild(e)}
 e.textContent=(/^#[0-9a-f]{6}$/i.test(d.accent)?'.mx-app,.mx-ov{--lumen:'+d.accent+'}':'')+(d.listW?'@media(min-width:1001px){.mx-app:not(.rail):not(.lc){grid-template-columns:215px '+(+d.listW)+'px minmax(0,1fr)}}':'');display();theme();applySize()}
const setD=(k,v)=>{const d=G('Disp');d[k]=v;P('Disp',d);look();paint()};
const OPTS=[['compact','Compact list'],['noprev','Hide message previews'],['serif','Serif reading font'],['airy','Roomy line spacing'],['contrast','High contrast'],['wide','Reader only'],['blur','Privacy blur'],['idle','Blur when idle'],['hide','Hide codes on screen'],['auto','Auto-copy codes'],['noswipe','Turn off swipe gestures'],['nobar','Hide quick filters'],['forget','Do not reopen last folder']];
function settings(){const d=G('Disp'),o=document.createElement('div');o.className='mx-ov';
 o.innerHTML=`<div class="mx-ovc"><b>Mail settings</b>${OPTS.map(x=>`<label class="mx-set"><span>${x[1]}</span><input type="checkbox" data-k="${x[0]}"${d[x[0]]?' checked':''}></label>`).join('')}<label class="mx-set"><span>Accent colour</span><input type="color" data-c value="${/^#[0-9a-f]{6}$/i.test(d.accent)?d.accent:'#e8ecf4'}"></label><label class="mx-set"><span>List width</span><input type="range" min="300" max="520" data-w value="${+d.listW||360}"></label><label class="mx-set"><span>Text size</span><input type="range" min="12" max="24" data-s value="${+J('asaxMailSize',15)}"></label><div class="mx-grid"><button class="btn mini" data-a="n">Allow desktop alerts</button><button class="btn mini" data-a="r">Reset appearance</button><button class="btn mini primary" data-a="x">Done</button></div></div>`;
 o.onchange=e=>{const t=e.target;if(t.dataset.k)setD(t.dataset.k,t.checked);else if(t.matches('[data-c]'))setD('accent',t.value);else if(t.matches('[data-w]'))setD('listW',+t.value);else if(t.matches('[data-s]')){P('Size',+t.value);applySize()}};
 o.onclick=e=>{const b=e.target.closest('[data-a]');if(e.target===o||(b&&b.dataset.a==='x'))return o.remove();if(!b)return;if(b.dataset.a==='n'){window.Notification?Notification.requestPermission().then(r=>ok('Alerts '+r)):bad('Not supported here')}else{P('Disp',{});P('Size',15);look();paint();o.remove()}};document.body.appendChild(o)}
/* 3. quick filter chips above the list */
Object.assign(VIEWS,{'Unread':i=>!i.read&&i.box==='in','Files':i=>!!i.na});
const _listE=list;list=function(v){if(G('Disp').nobar)return _listE(v);const n=f=>MS.items.filter(f).length;
 return '<div class="mx-quick">'+[['','All',MS.items.length],['Unread','Unread',n(VIEWS.Unread)],['Codes','Codes',n(codeOf)],['Files','Files',n(VIEWS.Files)],['VIP only','VIP',n(VIEWS['VIP only'])]].map(x=>`<button class="${(MS.view||'')===x[0]?'on':''}" onclick="mxView2('${x[0]}')">${x[1]} <em>${x[2]}</em></button>`).join('')+'</div>'+_listE(v)};
/* 4. swipe, 5. undo, 6. right-click menu */
function one(id,op){MS.chk={[id]:1};mxBulk(op)}
function trash(id){one(id,'trash');const t=document.createElement('div');t.className='mx-undo';t.innerHTML='Moved to trash <button>Undo</button>';t.querySelector('button').onclick=async()=>{t.remove();try{await api('mailAct',{ids:[id],op:'restore'});loadBox(true);loadState()}catch(e){bad(e.message)}};document.body.appendChild(t);setTimeout(()=>t.remove(),7000)}
const rowOf=e=>e.target.closest&&e.target.closest('.mx-i[data-k]');
document.addEventListener('contextmenu',e=>{const r=rowOf(e);if(!r||!onMail())return;e.preventDefault();document.querySelectorAll('.mx-ctx').forEach(x=>x.remove());const id=r.dataset.k,i=MS.items.find(x=>x.id===id);if(!i)return;
 const rows=[['Open',()=>mxOpen(id)],[i.star?'Unstar':'Star',()=>mxStar(id)],[i.read?'Mark unread':'Mark read',()=>one(id,i.read?'unread':'read')],[mxHas('Pins',id)?'Unpin':'Pin',()=>flip('Pins',id)],['Select',()=>mxChk(id)],MS.box==='trash'?['Restore',()=>one(id,'restore')]:['Move to trash',()=>trash(id)]];
 const m=document.createElement('div');m.className='mx-ctx';m.innerHTML=rows.map((x,n)=>`<button data-n="${n}">${x[0]}</button>`).join('');document.body.appendChild(m);m.style.left=Math.min(e.clientX,innerWidth-m.offsetWidth-8)+'px';m.style.top=Math.min(e.clientY,innerHeight-m.offsetHeight-8)+'px';
 m.onclick=ev=>{const b=ev.target.closest('[data-n]');if(b){m.remove();rows[+b.dataset.n][1]()}}});
['pointerdown','scroll'].forEach(n=>document.addEventListener(n,e=>{if(!e.target.closest||!e.target.closest('.mx-ctx'))document.querySelectorAll('.mx-ctx').forEach(x=>x.remove())},true));
/* 7. floating compose, 8. exit reader view, 9. reading progress, 10. app badge, 11. offline notice, 12. remember folder */
const mk=(cls,text,f)=>{const b=document.createElement('button');b.className=cls;b.textContent=text;b.onclick=f;b.hidden=true;document.body.appendChild(b);return b};
const fab=mk('mx-fab','✎ Write',()=>mxCompose()),exit=mk('mx-exit','Exit reader view',()=>setD('wide',false)),top2=mk('mx-top','↑',()=>scrollTo({top:0,behavior:'smooth'})),bar=document.body.appendChild(Object.assign(document.createElement('div'),{className:'mx-prog'}));
addEventListener('scroll',()=>{const h=document.documentElement.scrollHeight-innerHeight;bar.style.width=onMail()&&MS.cur&&h>200?Math.min(100,scrollY/h*100)+'%':'0';top2.hidden=!(onMail()&&scrollY>500)},{passive:true});
let badge=-1;setInterval(()=>{const on=onMail()&&!off();fab.hidden=!on;exit.hidden=!(on&&G('Disp').wide);if(!on)top2.hidden=true;
 if(navigator.setAppBadge&&MS.ready&&badge!==MS.unread){badge=MS.unread;(badge?navigator.setAppBadge(badge):navigator.clearAppBadge()).catch(()=>{})}
 if(onMail()){const x={b:MS.box,v:MS.view||'',s:MS.sort||''};P('Last',x)}},1000);
addEventListener('offline',()=>{if(onMail())bad('You are offline','New mail will not arrive until you reconnect')});addEventListener('online',()=>{if(onMail()){ok('Back online');mxRefresh()}});
const last=J('asaxMailLast',null);if(last&&!G('Disp').forget){if(BOXES.some(b=>b[0]===last.b))MS.box=last.b;MS.view=last.v;MS.sort=last.s}
KEYS.push('Size','Last');look();
const st6=document.createElement('style');st6.textContent='.mx-find{width:100%;padding:11px 14px;border-radius:12px;border:1px solid var(--rim);background:transparent;color:inherit;font:inherit}.mx-secs h4{margin:8px 0 6px;font:500 10px var(--mono);letter-spacing:.14em;text-transform:uppercase;color:var(--text-3)}[hidden]{display:none!important}.mx-set{display:flex;justify-content:space-between;align-items:center;gap:12px;font-size:13.5px}.mx-quick{display:flex;gap:6px;overflow-x:auto;padding:4px 4px 8px}.mx-quick button{white-space:nowrap;background:none;border:1px solid var(--rim);border-radius:99px;color:var(--text-3);padding:4px 11px;font-size:12px;cursor:pointer}.mx-quick button.on{background:rgba(127,127,140,.2);color:var(--text)}.mx-quick em{font:500 10px var(--mono);font-style:normal}.mx-ctx{position:fixed;z-index:100001;display:flex;flex-direction:column;min-width:170px;padding:5px;background:var(--void);border:1px solid var(--rim-hi);border-radius:12px}.mx-ctx button{background:none;border:0;color:var(--text);text-align:left;padding:8px 12px;cursor:pointer;border-radius:8px}.mx-ctx button:hover{background:rgba(127,127,140,.18)}.mx-undo,.mx-fab,.mx-exit,.mx-top{position:fixed;z-index:9000;border:1px solid var(--rim-hi);border-radius:99px;background:var(--void);color:var(--text);padding:11px 18px;cursor:pointer}.mx-undo{left:50%;transform:translateX(-50%);bottom:calc(84px + env(safe-area-inset-bottom,0px));white-space:nowrap}.mx-undo button{background:none;border:0;color:inherit;font-weight:700;margin-left:10px;cursor:pointer}.mx-fab{right:16px;bottom:calc(84px + env(safe-area-inset-bottom,0px));font-weight:600}.mx-exit{left:16px;bottom:calc(84px + env(safe-area-inset-bottom,0px))}.mx-top{right:16px;bottom:calc(140px + env(safe-area-inset-bottom,0px))}@media(min-width:1001px){.mx-fab{display:none}}.mx-prog{position:fixed;top:0;left:0;height:2px;width:0;background:#7ee2a8;z-index:100002;pointer-events:none}';document.head.appendChild(st6);
Object.assign(window,{mxMenu:openMenu,mxSettings:settings,mxView2:v=>{MS.view=v;MS.chk={};paint()}});
/* ── mobile layout: thumb bar + WhatsApp-style swipes ── */
const MQ=matchMedia('(max-width:760px)');
const mIc={more:'<svg class="mxi" viewBox="0 0 24 24"><circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/></svg>',
 filt:'<svg class="mxi" viewBox="0 0 24 24"><path d="M4 6h16M7 12h10M10 18h4"/></svg>',
 pin:'<svg class="mxi" viewBox="0 0 24 24"><path d="M9 4h6l-1 6 3 3v2H7v-2l3-3zM12 15v5"/></svg>',
 unread:'<svg class="mxi" viewBox="0 0 24 24"><path d="M4 5h16v11H9l-5 4z"/></svg>'};
const FILTERS=[['all','','All'],['unread','','Unread'],['star','','Starred'],['att','','Files'],['all','Codes','Codes'],['all','VIP only','VIP'],['snz','','Snoozed']];
function mFilter(f,v){MS.f=f;MS.view=v;MS.chk={};paint()}
function mBox(b){MS.f='all';MS.view='';MS.q='';mxBox(b)}
function mSheet(){menu('Filter',FILTERS.map(x=>[((MS.f===x[0]&&(MS.view||'')===x[1])?'✓ ':'')+x[2],()=>mFilter(x[0],x[1])])
 .concat([['Select messages',()=>{const i=vis()[0];if(i)mxChk(i.id)}],['Mark all as read',()=>mxReadAll()],['Refresh',()=>mxRefresh()]]))}
function mMore(){const rows=[['Trash',()=>mBox('trash')],['Snoozed',()=>{mBox('in');MS.f='snz';paint()}]];
 if(MS.boxes.length>1||MS.admin){rows.push([(MS.addr?'':'✓ ')+'All addresses',()=>mxAddr('')]);MS.boxes.forEach(b=>rows.push([(MS.addr===b.h?'✓ ':'')+b.h+'@',()=>mxAddr(b.h)]))}
 if(MS.admin)rows.push(['Manage addresses',()=>mxManage()]);
 rows.push(['Disposable aliases',()=>mxAliases()],['Scheduled',()=>mxSched()],['Commands',()=>mxPal()],['Mail menu',()=>openMenu()],['Mail settings',()=>settings()]);
 menu('More',rows)}
const _mlt=ltool;ltool=function(L){
 if(!MQ.matches||Object.keys(MS.chk).length)return _mlt(L);
 const inbox=MS.box==='in',flt=FILTERS.find(x=>x[0]===MS.f&&x[1]===(MS.view||''));
 const active=flt&&flt[2]!=='All'?flt[2]:MS.view||'';
 const n={};if(inbox)MS.items.forEach(i=>{if(i.box==='in'&&!i.read){const c=catOf(i);n[c]=(n[c]||0)+1}});
 const tag=MS.box==='trash'?'Trash':active;
 return `<div class="mx-mh" data-k="mh"><div class="mx-q2">${I.search}<input id="mxq" placeholder="Search mail" value="${esc(MS.q)}" oninput="mxSearch(this.value)" autocomplete="off"><button type="button" class="mx-mf${active?' on':''}" onclick="mSheet()" aria-label="Filter">${mIc.filt}</button></div>`
 +(inbox?`<div class="mx-seg">${CATS.map(c=>`<button type="button" data-k="sg${c[0]}" class="${(MS.cat||'')===c[0]?'on':''}" onclick="mxCat('${c[0]}')">${c[0]==='promos'?'Promos':c[1]}${c[0]&&n[c[0]]?`<em>${n[c[0]]}</em>`:''}</button>`).join('')}</div>`:'')
 +(tag?`<button type="button" class="mx-tagx" onclick="${MS.box==='trash'?"mBox('in')":"mFilter('all','')"}">${esc(tag)} ✕</button>`:'')
 +`<div class="mx-fb" hidden><button onclick="mxFilter('unread')">Unread</button></div><button class="mx-rf" hidden onclick="mxRefresh()">Refresh</button></div>`};

/* thumb bar */
const tabs=document.createElement('nav');tabs.className='mx-tabs';tabs.hidden=true;tabs.setAttribute('aria-label','Mail folders');document.body.appendChild(tabs);
const TABS=[['in','Inbox','inbox'],['star','Starred','star'],['out','Sent','send'],['draft','Drafts','file']];
tabs.onclick=e=>{const b=e.target.closest('button');if(!b)return;b.dataset.b==='more'?mMore():mBox(b.dataset.b)};
let tsig='',traf=0;
function mSync(){traf=0;const on=MQ.matches&&onMail()&&!!document.querySelector('#app .mx-app');
 document.body.classList.toggle('mx-m',on);document.body.classList.toggle('mx-reading',on&&!!MS.sel);
 tabs.hidden=!on||!!MS.sel||!!Object.keys(MS.chk).length;
 const app=document.querySelector('#app .mx-app');if(app&&app.classList.contains('picking')!==!!Object.keys(MS.chk).length)app.classList.toggle('picking');
 if(!on)return;
 const more=MS.box==='trash'||MS.f==='snz',badge=b=>(b==='in'||b==='draft')&&cnt(b)?`<em>${cnt(b)>99?'99+':cnt(b)}</em>`:'';
 const html=TABS.map(t=>`<button type="button" data-b="${t[0]}" class="${!more&&MS.box===t[0]?'on':''}"><i>${I[t[2]]}${badge(t[0])}</i>${t[1]}</button>`).join('')+`<button type="button" data-b="more" class="${more?'on':''}"><i>${mIc.more}</i>More</button>`;
 if(html!==tsig){tsig=html;tabs.innerHTML=html}}
const mQueue=()=>{if(!traf)traf=requestAnimationFrame(mSync)};
new MutationObserver(mQueue).observe(document.getElementById('app'),{childList:true,subtree:true,attributes:true,attributeFilter:['class']});
addEventListener('hashchange',mQueue);setInterval(mSync,1000);MQ.addEventListener&&MQ.addEventListener('change',()=>{paint();mQueue()});

/* swipes: right → Read/Unread + Pin · left → More + Trash · swipe all the way to do the first one */
const OPEN=148;let S0=null,openRow=null,eatClick=0;
function paintSwipe(r,x){
 const side=x>0?'l':x<0?'r':'';let a=r.querySelector(':scope>.mx-swa');
 if(a&&a.dataset.s!==side){a.remove();a=null}
 if(!a&&side){const i=MS.items.find(z=>z.id===r.dataset.k);if(!i)return;const tr=MS.box==='trash';
  const B=side==='l'?[i.box==='in'?['read',mIc.unread,i.read?'Unread':'Read']:['star',I.star,i.star?'Unstar':'Star'],['pin',mIc.pin,mxHas('Pins',i.id)?'Unpin':'Pin']]
   :[['more',mIc.more,'More'],tr?['restore',I.undo,'Restore']:['trash',I.trash,'Trash']];
  a=document.createElement('div');a.className='mx-swa '+side;a.dataset.s=side;
  a.innerHTML=B.map(b=>`<button type="button" data-a="${b[0]}">${b[1]}<span>${b[2]}</span></button>`).join('');r.appendChild(a)}
 if(a)a.style.width=Math.abs(x)+'px';
 r.style.setProperty('--sx',x+'px')}
function closeRow(r){if(!r)return;if(openRow===r)openRow=null;r.classList.remove('drag');r.style.setProperty('--sx','0px');const a=r.querySelector(':scope>.mx-swa');if(a)a.style.width='0px';
 setTimeout(()=>{if(openRow===r||(S0&&S0.r===r))return;const a2=r.querySelector(':scope>.mx-swa');if(a2)a2.remove();r.style.removeProperty('--sx');r.removeAttribute('data-keep');r.classList.remove('swiping');paint()},280)}
function moreFor(id){const i=MS.items.find(x=>x.id===id);if(!i)return;const tr=MS.box==='trash';
 const rows=[['Open',()=>mxOpen(id)],[i.star?'Unstar':'Star',()=>mxStar(id)]];
 if(i.box==='in')rows.push([i.read?'Mark unread':'Mark read',()=>one(id,i.read?'unread':'read')]);
 rows.push([mxHas('Pins',id)?'Unpin':'Pin to top',()=>flip('Pins',id)],['Select',()=>mxChk(id)],tr?['Delete forever',()=>one(id,'delete')]:['Move to trash',()=>trash(id)]);
 menu(i.subject||'(no subject)',rows)}
function act(a,r){const id=r.dataset.k,i=MS.items.find(x=>x.id===id);closeRow(r);if(!i)return;vib(12);
 if(a==='trash'){r.classList.add('gone');setTimeout(()=>trash(id),180)}else if(a==='restore')one(id,'restore');
 else if(a==='read')one(id,i.read?'unread':'read');else if(a==='star')mxStar(id);else if(a==='pin')flip('Pins',id);else moreFor(id)}
const vib=n=>{try{navigator.vibrate&&navigator.vibrate(n)}catch(e){}};
document.addEventListener('touchstart',e=>{const r=rowOf(e);
 if(openRow&&openRow!==r)closeRow(openRow);
 S0=null;if(!r||e.touches.length>1||G('Disp').noswipe||Object.keys(MS.chk).length||e.target.closest('.mx-swa'))return;
 S0={r,x:e.touches[0].clientX,y:e.touches[0].clientY,base:openRow===r?parseFloat(r.style.getPropertyValue('--sx'))||0:0,dir:'',full:false,now:0}},{passive:true});
document.addEventListener('touchmove',e=>{if(!S0)return;const dx=e.touches[0].clientX-S0.x,dy=e.touches[0].clientY-S0.y,r=S0.r;
 if(!S0.dir){if(Math.abs(dx)>10&&Math.abs(dx)>Math.abs(dy)*1.3){S0.dir='h';r.setAttribute('data-keep','');r.classList.add('swiping','drag')}else if(Math.abs(dy)>10){S0=null;return}else return}
 e.preventDefault();let x=S0.base+dx;const w=r.offsetWidth;x=Math.max(-w,Math.min(w,x));S0.now=x;
 const full=Math.abs(x)>w*.6;if(full!==S0.full){S0.full=full;if(full)vib(18)}
 paintSwipe(r,x);const a=r.querySelector(':scope>.mx-swa');if(a)a.classList.toggle('full',full)},{passive:false});
function endSwipe(cancel){if(!S0)return;const s=S0;S0=null;if(s.dir!=='h')return;eatClick=Date.now()+400;const r=s.r,x=s.now;r.classList.remove('drag');
 if(!cancel&&s.full){const b=r.querySelector(x>0?'.mx-swa button:first-child':'.mx-swa button:last-child');if(b)return act(b.dataset.a,r)}
 if(!cancel&&Math.abs(x)>64){openRow=r;paintSwipe(r,x>0?OPEN:-OPEN);const a=r.querySelector(':scope>.mx-swa');if(a)a.classList.remove('full')}else closeRow(r)}
document.addEventListener('touchend',()=>endSwipe(false));document.addEventListener('touchcancel',()=>endSwipe(true));
/* capture phase: swipe buttons act, and a tap on an open row only closes it */
document.addEventListener('click',e=>{const r=rowOf(e),b=e.target.closest&&e.target.closest('.mx-swa button');
 if(b&&r){e.preventDefault();e.stopPropagation();act(b.dataset.a,r);return}
 if(r&&(Date.now()<eatClick||openRow===r)){e.preventDefault();e.stopPropagation();if(Date.now()>=eatClick)closeRow(r)}},true);

const stm=document.createElement('style');stm.textContent=`
.mx-i{touch-action:pan-y}.mx-i.swiping{overflow:hidden;border-radius:0}
.mx-i.swiping>:not(.mx-swa){transform:translateX(var(--sx,0px));transition:transform .26s cubic-bezier(.2,.9,.3,1)}
.mx-i.drag>:not(.mx-swa){transition:none}
.mx-i>.mx-swa{position:absolute;top:0;bottom:0;display:flex;overflow:hidden;transition:width .26s cubic-bezier(.2,.9,.3,1);margin:0}
.mx-i.drag>.mx-swa{transition:none}.mx-swa.l{left:0}.mx-swa.r{right:0}
.mx-swa button{flex:1 1 0;min-width:0;border:0;padding:0;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;font:600 11px var(--sans);cursor:pointer;overflow:hidden;white-space:nowrap;transition:flex-grow .2s}
.mx-swa button svg{width:20px;height:20px;stroke:#fff}
.mx-swa.l button:first-child{background:#1f7aec}.mx-swa.l button:last-child{background:#8a8f99}
.mx-swa.r button:first-child{background:#8a8f99}.mx-swa.r button:last-child{background:#e0443a}
.mx-swa button[data-a=restore]{background:#2f8a4e!important}
.mx-swa.full.l button:last-child,.mx-swa.full.r button:first-child{flex-grow:0;flex-basis:0}
.mx-i.gone{opacity:0;transition:opacity .18s}
.mx-tabs{position:fixed;left:0;right:0;bottom:0;z-index:90;display:flex;padding:6px 4px calc(6px + env(safe-area-inset-bottom,0px));background:var(--surface);border-top:1px solid var(--rim);box-shadow:0 -10px 30px -18px rgba(0,0,0,.45)}
.mx-tabs button{flex:1;display:flex;flex-direction:column;align-items:center;gap:3px;background:none;border:0;color:var(--text-3);font:500 11px var(--sans);cursor:pointer;padding:0}
.mx-tabs i{position:relative;display:grid;place-items:center;width:52px;height:28px;border-radius:99px;transition:background .2s}
.mx-tabs svg.mxi{width:20px;height:20px}
.mx-tabs button.on{color:var(--text);font-weight:700}.mx-tabs button.on i{background:color-mix(in srgb,var(--text) 12%,transparent)}
.mx-tabs em{position:absolute;top:-2px;right:4px;min-width:16px;padding:0 4px;border-radius:9px;background:var(--text);color:var(--void);font:700 9.5px/16px var(--sans);font-style:normal}
@media(min-width:761px){.mx-tabs{display:none!important}}
@media(max-width:760px){
 body.mx-m.mx-m>main{padding-bottom:calc(84px + env(safe-area-inset-bottom,0px))!important;width:calc(100% - 12px)!important}
 body.mx-reading.mx-reading>main{padding-bottom:16px!important}
 body.mx-m .mx-hd,.mx-app .mx-side{display:none!important}
 .mx-app{gap:0}.mx-app .mx-l{padding:0!important;overflow:hidden;border-radius:18px}
 .mx-app .mx-ls{max-height:none!important;overflow:visible!important}
 .mx-mh{padding:8px 8px 6px;display:flex;flex-direction:column;gap:8px}
 .mx-mh .mx-q2{margin:0;position:relative;display:flex;align-items:center;gap:8px;height:44px;padding:0 5px 0 14px;border-radius:99px;border:1px solid var(--rim);background:var(--surface)}
 .mx-mh .mx-q2>svg{position:static;flex:none;transform:none}
 .mx-mh .mx-q2 input{flex:1;min-width:0;height:100%;padding:0!important;border:0!important;background:none!important;box-shadow:none!important}
 .mx-mf{flex:none;width:36px;height:36px;border-radius:50%;border:0;background:none;color:var(--text-2);display:grid;place-items:center;cursor:pointer}.mx-mf.on{background:var(--text);color:var(--void)}
 .mx-seg{display:flex;padding:3px;border-radius:13px;background:color-mix(in srgb,var(--text) 7%,transparent)}
 .mx-seg button{flex:1 1 auto;min-width:0;display:flex;align-items:center;justify-content:center;gap:4px;height:30px;padding:0 3px;border:0;border-radius:10px;background:none;color:var(--text-2);font:600 12px var(--sans);white-space:nowrap;cursor:pointer}
 .mx-seg button.on{background:var(--surface);color:var(--text);box-shadow:0 2px 8px -2px rgba(0,0,0,.25)}
 .mx-seg em{font:700 9.5px/14px var(--sans);font-style:normal;min-width:14px;padding:0 3px;border-radius:8px;background:var(--text);color:var(--void)}
 .mx-tagx{align-self:flex-start;border:1px solid var(--rim-hi);border-radius:99px;background:none;color:var(--text);padding:4px 11px;font:600 12px var(--sans);cursor:pointer}
 .mx-app .mx-quick{display:none}
 .mx-app .mx-i{padding:10px 12px;border-radius:0;border-bottom:1px solid var(--rim);-webkit-user-select:none;user-select:none}
 .mx-app:not(.picking) .mx-i>.mx-ck,.mx-app:not(.picking) .mx-i>.mx-sb:not(.on){display:none}
 .mx-app .mx-gh{padding:10px 14px 4px}
 .mx-fab{right:16px!important;bottom:calc(80px + env(safe-area-inset-bottom,0px))!important;width:56px;height:56px;padding:0!important;border-radius:19px!important;font-size:0;background:var(--text)!important;color:var(--void)!important;box-shadow:0 14px 28px -8px rgba(0,0,0,.55)}
 .mx-fab::before{content:"✎";font-size:24px}
 body.mx-reading .mx-fab{display:none!important}
}`;document.head.appendChild(stm);
Object.assign(window,{mSheet,mFilter,mBox});
})();
