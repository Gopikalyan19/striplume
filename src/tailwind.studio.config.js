// These colours change with the mode. Their values are at the top of src/css/studio.css.
const names = ['page', 'panel', 'panel-end', 'btn', 'card', 'line', 'edge', 'hover', 'ctl', 'ctl-hi', 'fg', 'soft', 'dim', 'mute', 'off', 'hi', 'on', 'focus', 'done', 'done-fg'];
const colors = Object.fromEntries(names.map(n => [n, `rgb(var(--${n}) / <alpha-value>)`]));
module.exports={content:['./studio.html','./assets/js/studio.js'],theme:{extend:{screens:{dt:'1100px'},colors:{...colors,over:'var(--over)',brand:'#4a48f6'},fontFamily:{sans:['"Hanken Grotesk"','system-ui','sans-serif'],display:['"Funnel Display"','system-ui','sans-serif']}}},plugins:[]}
