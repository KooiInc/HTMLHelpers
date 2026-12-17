import $ from "./Resource/Externals/jqx.min.js";
import $D from "./Resource/Externals/ticktock.min.js";
import regexhelper from "./Resource/Externals/REHelper.js";

import {
  default as interpolate,
  interpolateClear,
  addSymbolicStringExtensions } from "./Resource/Externals/splat.min.js";
setDefaultStyling();
const splatModule = {interpolate, interpolateClear, addSymbolicStringExtensions};
fixSBLinks2TopProblem();
export { $, logFactory, regexhelper, $D, splatModule };

function fixSBLinks2TopProblem() {
  // fix for stackblitz rewriting hrefs with target _top (see README)
  const isSB = /stackblitz/i.test(location.href);
  
  if (isSB) {
    console.info(`✔ Stackblitz rewrites links to _top. The 'stackblitzhelpers' module fixed it.`);
    $.handle({
      type: `click`,
      selector: `[target="_top"], .internalLink`,
      handler: ({ref}) => top.location.href = ref.href}
    );
  }
}

function logFactory(formatJSON) {
  formatJSON = !!formatJSON || true;
  const [logLamda, logTopLambda, logNMLambda, logNM2TopLamda] = [
    logItemFactory({formatJSON}),
    logItemFactory({toTop: true, formatJSON}),
    logItemFactory({noMarker: true, formatJSON}),
    logItemFactory({toTop: true, noMarker: true, formatJSON})];
  $.ul({id: "log2screen"}).appendTo(document.body);
  
  return {
    log: (...txt) => txt.forEach( logLamda ),
    logTop: (...txt) => txt.forEach( logTopLambda ),
    logNoMarker: (...txt) => txt.forEach( logNMLambda ),
    logNoMarker2Top: (...txt) => txt.forEach( logNM2TopLamda ),
  };
}

function logItemFactory({toTop, noMarker, formatJSON} = {}) {
  return content => {
    const where2PutIt = !!toTop ? $.at.start : $.at.end;
    const legacyHead = String(content).startsWith(`!!`);
    const withoutMarker = !!content?.data?.get(`header`) || !!noMarker || legacyHead;
    content = legacyHead
      ? content.slice(2)
      : !content.isJQx  && !$.IS(content, String, Number, Symbol)
      ? tryJSON(content, formatJSON) : content;
    return $.li()
      .addClass(withoutMarker ? `head` : ``)
      .append($.div(content))
      .renderTo($(`#log2screen`), where2PutIt);
  }
}

function tryJSON(content, formatted) {
  try { return formatted ? `<pre>${JSON.stringify(content, null, 2)}</pre>` : JSON.stringify(content); }
  catch(err) {return `Some [Object object] can not be converted to JSON`}
}

function setDefaultStyling() {
  $.editCssRules(`:root{--grey-default:rgba(112,92,92,0.9);--code-color:#555;}`,`li::marker{vertical-align:top;}`,`code:not(.hljs,.codeblock){background-color:rgb(227, 230, 232);color:var(--code-color);padding:1px 2px;display:inline-block;margin:1px 0px;border-radius:4px;font-style:normal;font-weight:normal;}`,`code.codeblock{display:block;padding:6px;border:1px solid #999;margin:0.5rem 0;background-color:#eee;white-space:pre-wrap;}`,`h3{marginTop:1.5rem;}`,`.thickBorder{border:5px solid green;borderWidth:5px;padding:0.5rem;display:inline-block;}`,`a.ExternalLink{text-decoration:none;color:rgb(0,0,238);background-color:#EEE;padding:3px;font-weight:bold;}`,`.cmmt{color:#888;}`,`.hidden{display:none;}`,`.attention{color:red; font-size:1.2em; font-weight:bold;}`,`#log2screen li{listStyle:'\\2713';paddingLeft:6px;margin:0.5rem 0 0 -1.2rem;font-family:monospace}`,`#log2screen li.head{list-style-type:none;font-weight:bold;margin-top:0.8rem;margin-bottom:-0.2rem;font-family:revert;}`,`.err{fontStyle:italic; color:red; }`,`a{text-decoration:none; font-weight:bold;}`,`a:hover{text-decoration:underline;}`,`a[target]:before,a.internalLink:before,a.externalLink:before{color:rgba(0,0,238,0.7);font-size:1.1rem;padding-right:2px;vertical-align:baseline;}`,`a[target="_blank"]:before,a.externalLink:before{content:'\\2197';}`,`a[data-top]:before,a.internalLink:before,a[target="_top"]:before{content:'\\21BA';}`);
}
