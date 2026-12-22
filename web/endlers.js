// Manually maintained outbound links. Never fetch external content or send fish data.
const endlerIndex = 'https://aquadiction.world/endlers/';
const endlerLines = [
  ['Black Bar', 'black-bar-endler', '#66e1af', '#ff963b'],
  ['Blue Star', 'blue-star-endlers', '#72c3ff', '#edfaff'],
  ['El Tigre', 'el-tigre-endler', '#ffd16d', '#ff7739'],
  ['Santa Maria', 'santa-maria-endler', '#f66156', '#ffc58b'],
  ['Snake Chest', 'snake-chest-endler', '#8ae3c7', '#facb6e'],
  ['Staeck', 'staeck-endler', '#84d4ee', '#ff8542'],
  ['Yellow Tiger', 'yellow-tiger-endler', '#ffe654', '#edb434']
].map(([line, slug, body, tail]) => ({
  line, slug, body, tail, breed: line+' Endler',
  url:'https://aquadiction.world/species-spotlight/'+slug+'/'
}));

function endlerText(value) {
  return String(value??'').toLowerCase().trim().replace(/[-_\s]+/g,' ').replace(/\bendlers\b/g,'endler');
}
function endlerFor(value) {
  const text=endlerText(value);
  return endlerLines.find(item=>[item.breed,item.line,'Endler '+item.line].some(s=>endlerText(s)===text));
}
function isEndler(breed) {
  return !!endlerFor(breed) || /\b(endler|poecilia wingei)\b/.test(endlerText(breed));
}
function aquaLink(url,label,cls='') {
  return '<a class="aqua-link '+cls+'" href="'+url+'" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer">'+q(label)+'<span aria-hidden="true">↗</span></a>';
}
function endlerPassport(breed) {
  if(!isEndler(breed))return '';
  const item=endlerFor(breed);
  return aquaLink(item?.url||endlerIndex,item?'Ảnh và cách nuôi · Aquadiction':'Các dòng Endler · Aquadiction','aqua-passport');
}
function endlerMenu() {
  return moduleRow('Thư viện Endler','Aquadiction · '+endlerLines.length+' dòng cá','endlers','','book');
}
// Decorative icons, not photographs or identification guides.
function endlerIcon({body,tail}) {
  return '<svg class="endler-icon" aria-hidden="true" viewBox="0 0 80 48">'+
    '<path fill="'+tail+'" d="M23 23Q12 12 3 11Q8 23 3 37Q13 35 23 26M32 17Q28 9 21 7Q37 6 47 14L39 18M36 31L29 41L49 33Z"/>'+
    '<path fill="'+body+'" d="M16 21C32 22 36 12 53 13Q67 13 76 23Q60 39 38 31Q27 26 16 27Z"/>'+
    '<path fill="#042430" d="M34 19L41 16L38 30L32 29ZM44 23Q55 19 57 25Q51 31 43 29Z"/>'+
    '<circle fill="'+tail+'" cx="49" cy="19" r="5"/><circle cx="65" cy="21" r="4" fill="#fff"/><circle cx="66" cy="21" r="2.6" fill="#082331"/></svg>';
}
function endlerResults(value) {
  const words=endlerText(value).split(' ');
  const items=endlerLines.filter(item=>words.every(word=>endlerText(item.breed+' Poecilia wingei').includes(word)));
  if(!items.length)return '<p class="sub">Không tìm thấy dòng phù hợp. Thử tên khác hoặc xem danh mục trên Aquadiction.</p>';
  const fish=all('fish').filter(f=>!f.memorial);
  return items.map(item=>{
    const mine=fish.filter(f=>endlerFor(f.breed)===item);
    return '<article class="endler-item"><div class="endler-row">'+endlerIcon(item)+
      '<div><h2>'+q(item.line)+'</h2>'+aquaLink(item.url,'Ảnh và cách nuôi')+'</div>'+
      (demo?'':'<button type="button" class="endler-add" data-action="add-endler" data-id="'+item.slug+'" aria-label="Thêm cá '+q(item.breed)+'">'+ico('plus')+'</button>')+
      '</div>'+(mine.length?'<div class="endler-mine">'+mine.map(f=>action(q(f.name),'passport',f.id,'fish')).join('')+'</div>':'')+'</article>';
  }).join('');
}
let endlerSearch='';
function endlerView() {
  return head('Thư viện Endler','fish')+
    '<div class="endler-intro"><em>Poecilia wingei</em>'+aquaLink(endlerIndex,'Aquadiction')+'</div>'+
    '<input type="search" id="endler-search" aria-label="Tìm dòng Endler" placeholder="Tìm dòng cá, ví dụ Blue Star" value="'+q(endlerSearch)+'">'+
    '<div id="endler-results" aria-live="polite">'+endlerResults(endlerSearch)+'</div>'+
    (demo?'<p class="sub small">Bạn đang xem bản mẫu. Mở Shun Fish bằng liên kết riêng để thêm cá.</p>':'');
}
function wireEndlers() {
  const input=$('#endler-search');
  input.oninput=()=>{
    endlerSearch=input.value;
    $('#endler-results').innerHTML=endlerResults(endlerSearch);
  };
}
function wireBreedPicker() {
  const input=$('#f-breed');
  input.insertAdjacentHTML('afterend','<details class="endler-picker"><summary>Chọn dòng Endler</summary>'+
    '<select id="endler-select" aria-label="Dòng Endler"><option value="">Chọn dòng cá</option>'+
    endlerLines.map(item=>'<option value="'+item.slug+'">'+q(item.line)+'</option>').join('')+
    '</select><div id="endler-source"></div></details>');
  const picker=$('#endler-select');
  function refresh() {
    const item=endlerFor(input.value);
    picker.value=item?.slug||'';
    $('#endler-source').innerHTML=aquaLink(item?.url||endlerIndex,item?'Xem '+item.line+' trên Aquadiction':'Xem danh mục Aquadiction');
  }
  input.oninput=refresh;
  picker.onchange=()=>{
    const item=endlerLines.find(x=>x.slug===picker.value);
    if(item)input.value=item.breed;
    refresh();
  };
  refresh();
}
