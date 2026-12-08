(() => {
    'use strict';
    const $ = id => document.getElementById(id);
    const boardEl = $('board'), targetEl = $('target');
    const n=8, N=n*n, MOVE_LIMIT=6;
    let board=[], target=[], start=[], moves=0, history=[], hintAt=-1, optimal=null, statusOverride='', solving=false;
    const endScreen=$('endScreen'), endTitle=$('endTitle'), endDescription=$('endDescription'), endEyebrow=$('endEyebrow'), endAction=$('endAction');
    function closeEndScreen(){endScreen.hidden=true;endScreen.classList.remove('is-open');}
    function showEndScreen(won){
      if(!endScreen.hidden && endScreen.dataset.result===(won?'won':'lost'))return;
      endScreen.dataset.result=won?'won':'lost';
      endEyebrow.textContent=won?'PUZZLE COMPLETE':'MOVES USED';
      endTitle.textContent=won?'You solved it':'Try again';
      endDescription.textContent=won?'The two configurations match.':`You used all ${MOVE_LIMIT} moves. Start again and try a new sequence.`;
      endAction.textContent=won?'New puzzle':'Restart';
      endAction.onclick=won?createNew:restart;
      endScreen.hidden=false;
      requestAnimationFrame(()=>endScreen.classList.add('is-open'));
      endAction.focus({preventScroll:true});
    }

    function toggleAt(a, pos) {
      const r=Math.floor(pos/n), c=pos%n;
      for(let i=Math.max(0,r-1);i<=Math.min(n-1,r+1);i++)
        for(let j=Math.max(0,c-1);j<=Math.min(n-1,c+1);j++) a[i*n+j]^=1;
    }
    function bits(x) { let v=0; while(x){x&=x-1n;v++;} return v; }
    // Solves B_8 P B_8 = state, choosing a minimum-weight pattern among all 2^15 solutions.
    function solveState(state) {
      const rows=[], values=state.slice();
      for(let k=0;k<N;k++) {
        const r=Math.floor(k/n), c=k%n;let mask=0n;
        for(let i=Math.max(0,r-1);i<=Math.min(n-1,r+1);i++)
          for(let j=Math.max(0,c-1);j<=Math.min(n-1,c+1);j++) mask|=1n<<BigInt(i*n+j);
        rows.push(mask);
      }
      const piv=[], free=[];let rk=0;
      for(let col=0;col<N;col++) {
        const bit=1n<<BigInt(col);let p=rk;
        while(p<N && (rows[p]&bit)===0n)p++;
        if(p===N){free.push(col);continue;}
        [rows[rk],rows[p]]=[rows[p],rows[rk]];
        [values[rk],values[p]]=[values[p],values[rk]];
        for(let j=0;j<N;j++)if(j!==rk && (rows[j]&bit)!==0n){rows[j]^=rows[rk];values[j]^=values[rk];}
        piv.push(col);rk++;
      }
      for(let i=rk;i<N;i++)if(values[i])return null;
      let particular=0n;
      for(let i=0;i<rk;i++)if(values[i])particular|=1n<<BigInt(piv[i]);
      const nullspace=free.map(c=>{
        const bit=1n<<BigInt(c);let v=bit;
        for(let i=0;i<rk;i++)if((rows[i]&bit)!==0n)v^=1n<<BigInt(piv[i]);
        return v;
      });
      let best=particular,bestWeight=bits(best),current=particular;
      const total=1<<nullspace.length;
      for(let step=1;step<total;step++) {
        const changed=Math.log2(step & -step);current^=nullspace[changed];
        const weight=bits(current);
        if(weight<bestWeight){bestWeight=weight;best=current;if(weight===0)break;}
      }
      return {mask:best,weight:bestWeight};
    }
    function difference() {return board.map((value,i)=>value^target[i]);}
    function isWon(){return board.every((v,i)=>v===target[i]);}

    function createNew() {
      if(solving)return;
      closeEndScreen();solving=false;
      // Generate two 8 x 8 boards with an EXACT minimum distance of 1, 2, 3, or 4.
      // Choose easier levels frequently: 20% one-move, 30% two-move,
      // 25% three-move, 25% four-move (before any retries).
      // A short press pattern guarantees reachability. solveState independently
      // verifies the true minimum in case a shorter equivalent pattern exists.
      let nextBoard, nextTarget;
      for (;;) {
        const delta=Array(N).fill(0);
        const all=Array.from({length:N},(_,i)=>i);
        for(let j=all.length-1;j>0;j--) {
          const k=Math.floor(Math.random()*(j+1));
          [all[j],all[k]]=[all[k],all[j]];
        }
        const difficultyRoll=Math.random();
        const pressCount=difficultyRoll<0.2?1:difficultyRoll<0.5?2:difficultyRoll<0.75?3:4;
        for(const index of all.slice(0,pressCount))toggleAt(delta,index);
        const answer=solveState(delta);
        if(!answer || answer.weight!==pressCount)continue;

        // Split the changed cells between the two boards. Their XOR, and
        // therefore every solution and its length, stays exactly the same.
        nextBoard=Array(N).fill(0);
        nextTarget=Array(N).fill(0);
        const differing=all.filter(i=>delta[i]);
        const unchanged=all.filter(i=>!delta[i]);
        for(let j=differing.length-1;j>0;j--) {
          const k=Math.floor(Math.random()*(j+1));
          [differing[j],differing[k]]=[differing[k],differing[j]];
        }
        const split=Math.floor(differing.length/2)+(differing.length%2 && Math.random()<.5 ? 1 : 0);
        differing.forEach((i,j)=>{(j<split?nextBoard:nextTarget)[i]=1;});

        // Up to two shared lights add variety without exceeding 18 per board.
        const maxShared=Math.min(2,18-Math.ceil(differing.length/2));
        const shared=Math.floor(Math.random()*(maxShared+1));
        for(let j=0;j<shared;j++)nextBoard[unchanged[j]]=nextTarget[unchanged[j]]=1;
        break;
      }
      board=nextBoard;target=nextTarget;start=nextBoard.slice();
      moves=0;history=[];hintAt=-1;statusOverride='';refresh();
    }
    function takeTurn(index) {
      if(solving || isWon() || moves>=MOVE_LIMIT)return;
      history.push({board:board.slice(),moves});
      toggleAt(board,index);moves++;hintAt=-1;statusOverride='';refresh();
    }
    function refresh() {
      const count=difference().reduce((a,b)=>a+b,0),won=count===0;
      const outOfMoves=!won && moves>=MOVE_LIMIT;
      optimal=won?{mask:0n,weight:0}:solveState(difference());
      const canFinish=Boolean(optimal) && optimal.weight<=MOVE_LIMIT-moves;
      boardEl.style.setProperty('--n',n);
      targetEl.style.setProperty('--n',n);
      if(boardEl.children.length!==N) {
        boardEl.replaceChildren(...Array.from({length:N},(_,i)=>{
          const tile=document.createElement('button');tile.type='button';tile.className='tile';tile.dataset.index=String(i);
          tile.addEventListener('click',()=>takeTurn(i));tile.addEventListener('mouseenter',()=>hover(i));tile.addEventListener('mouseleave',()=>hover(-1));
          return tile;
        }));
      }
      if(targetEl.children.length!==N) {
        targetEl.replaceChildren(...Array.from({length:N},()=>{
          const tile=document.createElement('span');tile.className='tile';tile.setAttribute('aria-hidden','true');return tile;
        }));
      }
      [...boardEl.children].forEach((el,i)=>{
        el.classList.toggle('on',Boolean(board[i]));el.classList.toggle('hint',hintAt===i);el.classList.toggle('solved',won||outOfMoves);
        el.disabled=solving||won||outOfMoves;el.setAttribute('aria-label',`Row ${Math.floor(i/n)+1}, column ${i%n+1}: ${board[i]?'on':'off'}`);
        el.setAttribute('aria-pressed',board[i]?'true':'false');
      });
      [...targetEl.children].forEach((el,i)=>el.classList.toggle('on',Boolean(target[i])));
      targetEl.setAttribute('aria-label',`Configuration 2, fixed target. Rows: ${Array.from({length:n},(_,i)=>target.slice(i*n,(i+1)*n).join('')).join(', ')}`);
      $('moves').textContent=String(moves);
      $('minimum').textContent=optimal?String(optimal.weight):'—';
      $('remaining').textContent=String(MOVE_LIMIT-moves);
      $('turn').textContent=`${n} × ${n}`;
      $('statusDot').classList.toggle('done',won);
      $('statusDot').classList.toggle('failed',outOfMoves);
      $('gameStatus').textContent=won?'Target matched':outOfMoves?'Out of moves':'Game in progress';
      $('message').textContent=won?`Target matched in ${moves} ${moves===1?'move':'moves'}!`:outOfMoves?'No moves left.':solving?'Solving one move at a time…':!canFinish?'You need more moves than you have left. Try Undo or Restart.':statusOverride||'Match the target using no more than 6 moves.';
      $('undo').disabled=solving||history.length===0;
      $('reset').disabled=solving||moves===0;
      $('new').disabled=solving;
      $('hint').disabled=solving||won||outOfMoves||!canFinish;
      $('solve').disabled=solving||won||outOfMoves||!canFinish;
      if(won)showEndScreen(true);else if(outOfMoves)showEndScreen(false);
    }
    function hover(index) {
      for(const el of boardEl.children){const j=Number(el.dataset.index);
        const near=index>=0&&Math.abs(Math.floor(j/n)-Math.floor(index/n))<=1&&Math.abs(j%n-index%n)<=1;
        el.classList.toggle('in-range',near);
      }
    }
    $('new').addEventListener('click',createNew);
    $('undo').addEventListener('click',()=>{
      if(!history.length)return;const prev=history.pop();board=prev.board;moves=prev.moves;
      hintAt=-1;statusOverride='';refresh();
    });
    function restart(){
      if(solving)return;
      closeEndScreen();board=start.slice();history=[];moves=0;hintAt=-1;statusOverride='';refresh();
    }
    $('reset').addEventListener('click',restart);
    $('hint').addEventListener('click',()=>{
      if(solving||isWon()||moves>=MOVE_LIMIT||!optimal||!optimal.weight||optimal.weight>MOVE_LIMIT-moves)return;let i=0;
      while(i<N && ((optimal.mask>>BigInt(i))&1n)===0n)i++;
      hintAt=i;statusOverride=`Optimal hint: press row ${Math.floor(i/n)+1}, column ${i%n+1}.`;refresh();
    });
    const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
    $('solve').addEventListener('click',async()=>{
      if(solving||isWon()||moves>=MOVE_LIMIT||!optimal||optimal.weight>MOVE_LIMIT-moves)return;
      const presses=Array.from({length:N},(_,i)=>i).filter(i=>((optimal.mask>>BigInt(i))&1n)!==0n);
      solving=true;hintAt=-1;statusOverride='';refresh();
      for(const i of presses){
        history.push({board:board.slice(),moves});toggleAt(board,i);moves++;
        refresh();
        const tile=boardEl.children[i];tile.classList.remove('solve-flash');void tile.offsetWidth;tile.classList.add('solve-flash');
        await pause(1450);
      }
      solving=false;refresh();
    });
    createNew();
    window.PuzzlePanicTest={solveState,toggleAt,getBoard:()=>board.slice(),getTarget:()=>target.slice(),getStart:()=>start.slice(),getSize:()=>n,difference,isWon,getMoves:()=>moves,getRemaining:()=>MOVE_LIMIT-moves,getMoveLimit:()=>MOVE_LIMIT,getShortestPath:()=>optimal?.weight,isOutOfMoves:()=>!isWon()&&moves>=MOVE_LIMIT};
  })();
