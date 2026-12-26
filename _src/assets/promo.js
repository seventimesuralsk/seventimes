/* Страница проекта «Армандар орындалады»: появление блоков при прокрутке. */
!function(){
var root=document.querySelector(".pz");if(!root)return;
document.documentElement.classList.add("pz-js");
var rm=false;try{rm=matchMedia("(prefers-reduced-motion: reduce)").matches}catch(e){}
/* появление блоков */
var rv=[].slice.call(root.querySelectorAll(".rv:not(.day)"));
rv.forEach(function(e){var p=e.parentNode,k=[].indexOf.call(p.children,e);e.style.setProperty("--dl",(Math.min(k,6)*.15)+"s")});
if(rm||!("IntersectionObserver" in window))rv.forEach(function(e){e.classList.add("in")});
else{var io=new IntersectionObserver(function(en){en.forEach(function(x){if(x.isIntersecting){io.unobserve(x.target);x.target.classList.add("in")}})},{rootMargin:"0px 0px -8% 0px"});rv.forEach(function(e){io.observe(e)})}
}();
