// paper and ink change with the mode. Their values are at the top of src/css/home.css.
const mode = name => `rgb(var(--${name}) / <alpha-value>)`;
module.exports={content:['./index.html','./assets/js/home.js'],theme:{extend:{colors:{paper:mode('paper'),ink:mode('ink')},fontFamily:{display:['"Funnel Display"','system-ui','sans-serif'],sans:['"Hanken Grotesk"','system-ui','sans-serif']}}}}
