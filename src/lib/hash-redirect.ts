// The old Flutter site used hash URLs (/#/projects/p1 and so on). Fragments
// never reach a server, so this inline script on / maps them to the new pages
// and sections, and again whenever the hash changes on this page. The address
// changes at once, before the router reads it (it would write the old one
// back); the scroll waits for the document to be parsed. tests/render.spec.ts checks that every in-page target
// exists on the home page, so the map follows the page as it changes.
export const HASH_ROUTES: Record<string, string> = {
  "#/": "",
  "#/experience": "#experience",
  "#/experience/1": "#codebeex",
  "#/experience/2": "#vasetkala-role",
  "#/projects": "#desk",
  "#/projects/p1": "/work/photo-shark",
  "#/projects/p2": "#inventory-genius",
  "#/projects/p3": "/work/parts-creator",
  "#/projects/p4": "#vasetkala",
  "#/education": "#tehran-to-padova",
};

export const hashRedirect = `(function(){var m=${JSON.stringify(HASH_ROUTES)};
function go(loaded){var h=location.hash;if(h.indexOf("#/")!==0)return;
var t=Object.prototype.hasOwnProperty.call(m,h)?m[h]:"";
if(t.charAt(0)==="/"){location.replace(t);return}
history.replaceState(null,"",location.pathname+t);
var jump=function(){var el=t&&document.getElementById(t.slice(1));if(el)el.scrollIntoView()};
if(loaded)jump();else document.addEventListener("DOMContentLoaded",jump)}
go(false);window.addEventListener("hashchange",function(){go(true)})})();`;
