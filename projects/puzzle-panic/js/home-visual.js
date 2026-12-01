(() => {
  const exemplar=[
    '10110110','01001001','11100011','00110100',
    '10011101','01100110','11001010','00111001'
  ].join('');
  for(const el of document.querySelectorAll('.style-thumb-board')) {
    el.replaceChildren(...Array.from(exemplar,bit=>{
      const tile=document.createElement('span');
      if(bit==='1')tile.className='on';
      return tile;
    }));
  }
})();
