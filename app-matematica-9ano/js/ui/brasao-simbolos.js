// Os 7 símbolos centrais do brasão V4, em camadas.

import { AM, K } from './brasao-pecas.js';

// Símbolos centrais V4: efeito cloisonné com sombra de contato vetorial, bisel duplo e detalhes finos.
export function simbolo(id, metalId, i) {
  const m = `url(#${metalId}${i})`;
  const mLt = metalId === 'o' ? '#fff8cc' : metalId === 'p' ? '#ffffff' : '#f8d7b2';
  const mDk = metalId === 'o' ? '#7a4500' : metalId === 'p' ? '#434e70' : '#52260c';
  const ink = (d, w = 2.6) => `<path d="${d}" fill="none" stroke="${K}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;

  if (id === 'pi') {
    const p = 'M75 91Q84 81 95 82H126M92 84Q92 108 80 125M113 84V113Q113 125 125 119';
    return `<g transform="translate(2 3.2)" opacity=".46">${ink(p, 12.2)}</g>
      <path d="${p}" fill="none" stroke="${K}" stroke-width="11.6" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${p}" fill="none" stroke="${mDk}" stroke-width="8.2" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${p}" fill="none" stroke="${m}" stroke-width="6.2" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M77 89Q85 82 94 83H124M92 86Q91 106 82 122M113 87V112" fill="none" stroke="${mLt}" stroke-width="1.9" stroke-linecap="round"/>
      <path d="M73 125H87M106 124H120" stroke="${K}" stroke-width="5.2" stroke-linecap="round"/>
      <path d="M73 125H87M106 124H120" stroke="${m}" stroke-width="2.8" stroke-linecap="round"/>
      <circle cx="125" cy="82" r="2.9" fill="${AM}" stroke="${K}" stroke-width="1.4"/>
      <circle cx="75" cy="91" r="2.4" fill="${AM}" stroke="${K}" stroke-width="1.3"/>`;
  }
  if (id === 'raiz') {
    const p = 'M71 106L81 100L93 126L108 79H130';
    return `<g transform="translate(2 3.2)" opacity=".46">${ink(p, 11.8)}</g>
      <line x1="108" y1="88" x2="129" y2="88" stroke="${mLt}" stroke-width="1.3" stroke-dasharray="2.8 2.8" opacity=".5"/>
      <path d="${p}" fill="none" stroke="${K}" stroke-width="11.4" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${p}" fill="none" stroke="${mDk}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${p}" fill="none" stroke="${m}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M72 105L81 100L93 124L108 80H129" fill="none" stroke="${mLt}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="130" cy="79" r="3.2" fill="${AM}" stroke="${K}" stroke-width="1.4"/>
      <circle cx="129" cy="78" r="1" fill="#fff"/>
      <path d="M111 113Q118 99 125 113M114 106.5H122" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".92"/>`;
  }
  if (id === 'triangulo') {
    return `<g transform="translate(2 3.2)" opacity=".46"><path d="M75 123V80L128 123Z" fill="${K}"/></g>
      <path d="M75 123V80L128 123Z" fill="${mDk}" fill-opacity=".62" stroke="${K}" stroke-width="9.2" stroke-linejoin="round"/>
      <path d="M75 123V80L128 123Z" fill="none" stroke="${m}" stroke-width="5.2" stroke-linejoin="round"/>
      <path d="M75 123V80L128 123Z" fill="none" stroke="${mLt}" stroke-width="1.5" stroke-linejoin="round"/>
      <rect x="75" y="109" width="14" height="14" fill="${AM}" fill-opacity=".34" stroke="${AM}" stroke-width="2.2"/>
      <circle cx="82" cy="116" r="1.9" fill="${AM}"/>
      <path d="M75 123L98 99" stroke="#fff" stroke-width="1.6" stroke-dasharray="3 3" opacity=".82"/>
      <path d="M116 113A15 15 0 0 0 113 123" fill="none" stroke="${AM}" stroke-width="1.9"/>
      <path d="M84 94A13 13 0 0 0 75 95" fill="none" stroke="#fff" stroke-width="1.5" opacity=".78"/>
      <line x1="69" y1="98" x2="73" y2="98" stroke="${mLt}" stroke-width="1.4" opacity=".7"/>
      <line x1="69" y1="103" x2="73" y2="103" stroke="${mLt}" stroke-width="1.4" opacity=".7"/>
      <line x1="101" y1="127" x2="101" y2="131" stroke="${mLt}" stroke-width="1.4" opacity=".7"/>
      <circle cx="75" cy="80" r="3" fill="${mLt}" stroke="${K}" stroke-width="1.3"/>
      <circle cx="128" cy="123" r="3" fill="${mLt}" stroke="${K}" stroke-width="1.3"/>
      <circle cx="75" cy="123" r="3" fill="${mLt}" stroke="${K}" stroke-width="1.3"/>`;
  }
  if (id === 'infinito') {
    const p = 'M100 103C92 91 84 87 77 87A15 15 0 0 0 77 119C84 119 92 115 100 103C108 91 116 87 123 87A15 15 0 0 1 123 119C116 119 108 115 100 103Z';
    return `<g transform="translate(2 3.2)" opacity=".46">${ink(p, 13.2)}</g>
      <path d="${p}" fill="none" stroke="${K}" stroke-width="12.6" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${p}" fill="none" stroke="${mDk}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${p}" fill="none" stroke="${m}" stroke-width="6.8" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M93 111C88 116 83 119 77 119A15 15 0 0 1 77 87C83 87 89 90 95 97" fill="none" stroke="${mLt}" stroke-width="2" stroke-linecap="round"/>
      <path d="M107 95C112 90 117 87 123 87A15 15 0 0 1 123 119C117 119 111 116 105 109" fill="none" stroke="${mLt}" stroke-width="2" stroke-linecap="round"/>
      <path d="M93.5 95.5L106.5 110.5" stroke="${K}" stroke-width="11.6" stroke-linecap="round"/>
      <path d="M93.5 95.5L106.5 110.5" stroke="${AM}" stroke-width="5.6" stroke-linecap="round"/>
      <path d="M93.5 95.5L106.5 110.5" stroke="#fff9d6" stroke-width="1.6" stroke-linecap="round"/>
      <circle cx="77" cy="103" r="3.4" fill="${AM}" stroke="${K}" stroke-width="1.3"/>
      <circle cx="123" cy="103" r="3.4" fill="${AM}" stroke="${K}" stroke-width="1.3"/>
      <circle cx="76" cy="102" r="1" fill="#fff"/>
      <circle cx="122" cy="102" r="1" fill="#fff"/>`;
  }
  if (id === 'xis') {
    const a = 'M79 84C88 82 95 93 100 103C105 113 112 124 121 122';
    const b = 'M121 84C112 82 105 93 100 103C95 113 88 124 79 122';
    return `<g transform="translate(2 3.2)" opacity=".46">${ink(a, 12)}${ink(b, 12)}</g>
      <path d="${a}" fill="none" stroke="${K}" stroke-width="11.6" stroke-linecap="round"/>
      <path d="${a}" fill="none" stroke="${mDk}" stroke-width="7.4" stroke-linecap="round"/>
      <path d="${a}" fill="none" stroke="${m}" stroke-width="4.6" stroke-linecap="round"/>
      <path d="${b}" fill="none" stroke="${K}" stroke-width="12" stroke-linecap="round"/>
      <path d="${b}" fill="none" stroke="${mDk}" stroke-width="8.4" stroke-linecap="round"/>
      <path d="${b}" fill="none" stroke="${m}" stroke-width="6.4" stroke-linecap="round"/>
      <path d="${b}" fill="none" stroke="${mLt}" stroke-width="2" stroke-linecap="round"/>
      <circle cx="79" cy="84" r="2.8" fill="${AM}" stroke="${K}" stroke-width="1.2"/>
      <circle cx="121" cy="122" r="2.8" fill="${AM}" stroke="${K}" stroke-width="1.2"/>
      <circle cx="121" cy="84" r="2.8" fill="${AM}" stroke="${K}" stroke-width="1.2"/>
      <circle cx="79" cy="122" r="2.8" fill="${AM}" stroke="${K}" stroke-width="1.2"/>
      <circle cx="100" cy="103" r="3.6" fill="${AM}" stroke="${K}" stroke-width="1.4"/>
      <circle cx="99" cy="102" r="1.1" fill="#fff"/>`;
  }
  if (id === 'foguete') {
    return `<g transform="translate(2 3)" opacity=".44">
        <path d="M100 66C116 79 119 100 112 117H88C81 100 84 79 100 66Z" fill="${K}"/>
      </g>
      <circle cx="92" cy="129" r="4.8" fill="#cbd5e1" opacity=".42"/>
      <circle cx="108" cy="130" r="4.4" fill="#cbd5e1" opacity=".38"/>
      <path d="M91 117L100 142L109 117Z" fill="#f97316" stroke="${K}" stroke-width="2" stroke-linejoin="round"/>
      <path d="M94.5 117L100 133.5L105.5 117Z" fill="${AM}"/>
      <path d="M97.8 117L100 125.5L102.2 117Z" fill="#fff9d6"/>
      <path d="M88 101L72 123L89 116Z" fill="${mDk}" stroke="${K}" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M112 101L128 123L111 116Z" fill="${mDk}" stroke="${K}" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M87 105L77 119L87 114Z" fill="${m}" opacity=".8"/>
      <path d="M113 105L123 119L113 114Z" fill="${m}" opacity=".8"/>
      <path d="M100 66C116 79 119 100 112 117H88C81 100 84 79 100 66Z" fill="${m}" stroke="${K}" stroke-width="2.8" stroke-linejoin="round"/>
      <path d="M100 66C91 78 88 97 92 116H88C81 100 84 79 100 66Z" fill="${mLt}" opacity=".48"/>
      <path d="M100 66C109 78 112 97 108 116H112C119 100 116 79 100 66Z" fill="${mDk}" opacity=".38"/>
      <path d="M90 83Q100 88 110 83" fill="none" stroke="${K}" stroke-width="1.9"/>
      <path d="M86.5 109Q100 112.5 113.5 109" fill="none" stroke="${K}" stroke-width="1.7"/>
      <path d="M100 104V117" stroke="${K}" stroke-width="2.4" stroke-linecap="round"/>
      <circle cx="100" cy="94.5" r="8" fill="${mDk}" stroke="${K}" stroke-width="2.2"/>
      <circle cx="100" cy="94.5" r="5.3" fill="#5ef0ff" stroke="${K}" stroke-width="1.4"/>
      <circle cx="98.2" cy="92.7" r="1.9" fill="#ffffff" opacity=".88"/>
      <circle cx="92.5" cy="112.5" r="1.15" fill="${K}"/>
      <circle cx="107.5" cy="112.5" r="1.15" fill="${K}"/>`;
  }
  return `<g transform="translate(2 3)" opacity=".44"><circle cx="100" cy="103" r="20.5" fill="${K}"/></g>
    <path d="M65 114A37 11 -18 0 1 135 92" fill="none" stroke="${K}" stroke-width="7.6" stroke-linecap="round"/>
    <path d="M65 114A37 11 -18 0 1 135 92" fill="none" stroke="${mDk}" stroke-width="5.2" stroke-linecap="round"/>
    <path d="M65 114A37 11 -18 0 1 135 92" fill="none" stroke="${AM}" stroke-width="2.6" stroke-linecap="round"/>
    <circle cx="100" cy="103" r="20" fill="url(#pl${i})" stroke="${K}" stroke-width="2.9"/>
    <path d="M82 96Q100 101 118 93M81 105Q100 111 119 102M85 114Q100 118 115 112" fill="none" stroke="${K}" stroke-width="1.5" opacity=".3"/>
    <circle cx="92" cy="95" r="3.4" fill="${mDk}" opacity=".35"/>
    <circle cx="108" cy="111" r="2.6" fill="${mDk}" opacity=".35"/>
    <circle cx="93" cy="94" r="7.2" fill="#fff" opacity=".2"/>
    <path d="M135 92A37 11 -18 0 1 65 114" fill="none" stroke="${K}" stroke-width="9" stroke-linecap="round"/>
    <path d="M135 92A37 11 -18 0 1 65 114" fill="none" stroke="${AM}" stroke-width="5.2" stroke-linecap="round"/>
    <path d="M134 93A36 10 -18 0 1 66 113" fill="none" stroke="#fff7c2" stroke-width="1.5" stroke-linecap="round"/>
    <circle cx="130" cy="80" r="4.1" fill="#e6eeff" stroke="${K}" stroke-width="1.5"/>
    <circle cx="128.8" cy="78.8" r="1.3" fill="#fff"/>
    <circle cx="71" cy="121" r="2.3" fill="${AM}" stroke="${K}" stroke-width="1"/>`;
}
