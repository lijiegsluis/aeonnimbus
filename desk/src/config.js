/* ── Everything you can switch on or fill in ─────────────── */
const CONFIG={
  gate:true,                              // false = every tab open to everyone
  hidden:[],                              // e.g. ['NFLX']: shown as "?" until the reader logs in. The main site shows every position, so none here
  kept:['ORCL','NVDA'],                   // closed past their stop, and you decided to keep them open
  drafts:true,                            // "Draft" label on the written research; false once you have reviewed it
  substack:'https://aeonnimbus.substack.com',site:'https://aeonnimbus.com',linkedin:'https://www.linkedin.com/in/lijieguo-es/',
  book:{aum:1e7,date:'30 Nov 2026',themeCap:40,maxSize:15},
  weeklyFrom:'2027-01-03',                // first Sunday note
  supabase:{url:'',key:''},               // project URL and public "anon" key: real login, comments, editing
  discord:'',                             // invite link; opens the Community tab
  video:'',                               // YouTube id, shown on Investor letters
  goatcounter:'',                         // e.g. https://aeonnimbus.goatcounter.com/count ; loads only after "Allow"
  paid:{on:false,name:'Premium',price:'',items:[]}}; // a paid plan, billed by Substack
/* {id:'YouTube id',t:'Title',d:'2027-01-20',s:'One line',m:42} */
const EPISODES=[];
/* {t:'Title',d:'2027-01-20',h:'18:00 London',s:'One line',url:'sign-up link',id:'YouTube id once recorded'} */
const WEBINARS=[];
/* Real quotes only, with permission: {q:'…',n:'Name',r:'Role'} */
const QUOTES=[];
