export default function Scene(){return <svg className="landscape" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
<defs><linearGradient id="sky" x2="0" y2="1"><stop stopColor="#292b53"/><stop offset=".48" stopColor="#7e729c"/><stop offset=".8" stopColor="#dfaaa9"/><stop offset="1" stopColor="#f2c6a5"/></linearGradient><linearGradient id="water" x2="0" y2="1"><stop stopColor="#b69ab2"/><stop offset="1" stopColor="#41445e"/></linearGradient><linearGradient id="hill" x2="0" y2="1"><stop stopColor="#595a81"/><stop offset="1" stopColor="#303d58"/></linearGradient><radialGradient id="glow"><stop stopColor="#ffe9d3" stopOpacity=".5"/><stop offset="1" stopColor="#ffe9d3" stopOpacity="0"/></radialGradient><filter id="blur"><feGaussianBlur stdDeviation="15"/></filter></defs>
<path fill="url(#sky)" d="M0 0h1600v1000H0z"/><circle cx="1190" cy="280" r="180" fill="url(#glow)"/><circle cx="1190" cy="280" r="47" fill="#ffe9d8" opacity=".9"/>
<g fill="#f4d5d1" opacity=".16" filter="url(#blur)" className="clouds"><path d="M-100 315q150-70 350 0t330 8v24H-100z"/><path d="M900 420q150-60 350-10t450 0v26H900z"/><path d="M700 130q200-30 400 0t300 0v14H700z"/></g>
<path d="M0 640L130 540 200 560 370 360 505 523 590 480 780 650 900 620 1100 500 1220 570 1340 470 1600 620V1000H0" fill="#767292"/>
<path d="m235 510 135-150 135 163-91-59-43 9-27-42-44 60z" fill="#d3bdd0" opacity=".65"/>
<path d="M0 670q140-150 320-50t310 50q170-100 310 0t270-60 390 20v370H0" fill="url(#hill)"/>
<path d="M0 750q300-80 550 0t550-20 500 10v260H0" fill="url(#water)"/>
<g fill="none" stroke="#ecd1c7" opacity=".18"><path d="M960 790h290m-220 20h330m-390 28h210m-420 90h400m-900-110h270M20 880h450m600 80h400"/></g>
<path d="M0 670q80-10 170 50t190 160l-100 120H0zM1600 650q-70 90-190 170t-280 180h470z" fill="#28374c"/>
<g fill="#253047"><path d="M1250 733h160v12h-160zm20-8V615h12v110zm108 0V615h12v110z"/><path d="M1230 614q90-10 100-42 25 35 102 42l-12 13h-180z"/><path d="M1255 572q70-12 75-37 14 28 77 37l-12 10h-128z"/><path d="M1310 580h40v25h-40zm16-57h7v20h-7z"/><path d="M1263 640h135v7h-135z"/></g>
<g stroke="#252d43" fill="none" strokeLinecap="round"><path d="M-30 30Q130 100 200 380q20 100 100 220M80 160q150-20 300-100M170 300Q300 220 430 265M110 210Q10 300-30 380M190 370q100-80 160-70" strokeWidth="20"/><path d="M280 90l60-90m-90 95 130 40m-50 110 60-80m-30 80 140 20m-190 57 100 60" strokeWidth="9"/></g>
<g fill="#c99cb8" opacity=".85">{Array.from({length:45},(_,i)=><ellipse key={i} cx={20+(i*79)%470} cy={30+(i*47)%310} rx={25+i%17} ry={12+i%12} transform={'rotate('+(i*31)+','+(20+(i*79)%470)+','+(30+(i*47)%310)+')'}/>)}</g>
<g fill="#edb8cb" opacity=".65">{Array.from({length:30},(_,i)=><circle key={i} cx={(i*97)%450} cy={35+(i*41)%270} r={6+i%10}/>)}</g>
<g fill="#1c2a3c"><path d="M0 1000V880l15 20 14-60 20 65 30-35 25 75 25-20 40 75zm1600 0V850l-25 35-15-60-20 100-30-15-20 90z"/></g>
</svg>}

