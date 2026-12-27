// The Proware wardrobe, drawn. Every piece hangs from the top centre of a
// 240 x 300 box so the same drawing works on the rail, on a card and in a dialog.
const NAVY = '#14264f';
const NAVY_DEEP = '#0c1936';
const NAVY_LIGHT = '#243b72';
const WHITE = '#ffffff';
const WHITE_SHADE = '#dbe4f2';
const GOLD = '#ffd100';
const GOLD_SHADE = '#e6b400';
const BLUE = '#1f62cf';
const BLUE_SHADE = '#174fae';
const WIRE = '#9fb0c9';

const hook = `<path d="M120 48V30c0-6 11-7 11-16a11 11 0 1 0-22 0" fill="none" stroke="${WIRE}" stroke-width="5" stroke-linecap="round"/>`;
const woodHanger = `${hook}<path d="M60 74 120 46l60 28" fill="none" stroke="#c08a4e" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`;
const clipHanger = `${hook}<path d="M66 54h108" stroke="${WIRE}" stroke-width="6" stroke-linecap="round"/><path d="M80 50h14v26H80zM146 50h14v26h-14z" fill="#6f83a3"/>`;

const crest = (x, y, size, fill, mark) => `<g transform="translate(${x} ${y}) scale(${size})"><path d="M0-12c5 3 9 3 12 3 0 11-3 18-12 23-9-5-12-12-12-23 3 0 7 0 12-3Z" fill="${fill}"/><path d="m-6 1 6-6 6 6M-6 7l6-6 6 6" fill="none" stroke="${mark}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></g>`;

const SHIRT = 'M94 52 60 65q-9 4-13 13L20 134l38 19 10-20v132q0 7 7 7h90q7 0 7-7V133l10 20 38-19-27-56q-4-9-13-13l-34-13Z';
const sleeveFolds = color => `<path d="M68 133l5-34M172 133l-5-34" fill="none" stroke="${color}" stroke-width="3" stroke-linecap="round"/>`;

let clips = 0;
const pieces = {
  polo: () => `${woodHanger}
    <path d="${SHIRT}" fill="${WHITE}"/>
    <path d="M151 60q8 100-3 212h17q7 0 7-7V133l10 20 38-19-27-56q-4-9-13-13Z" fill="${WHITE_SHADE}" opacity=".75"/>
    <path d="m24 126 40 20-6 7-38-19ZM216 126l-40 20 6 7 38-19Z" fill="${NAVY}"/>
    ${sleeveFolds('#c3d0e4')}
    <path d="M96 50q24 14 48 0l-24 40Z" fill="#c3d0e4"/>
    <path d="M120 88v184" stroke="#c3d0e4" stroke-width="3"/>
    <path d="M96 48 82 59l16 41 22-14ZM144 48l14 11-16 41-22-14Z" fill="${WHITE}" stroke="${NAVY}" stroke-width="3.5" stroke-linejoin="round"/>
    <g fill="${NAVY}"><circle cx="126" cy="116" r="3"/><circle cx="126" cy="150" r="3"/><circle cx="126" cy="184" r="3"/><circle cx="126" cy="218" r="3"/><circle cx="126" cy="250" r="3"/></g>
    <path d="M140 124h24v24q-12 8-24 0Z" fill="${WHITE}" stroke="#c3d0e4" stroke-width="2.5"/>${crest(152, 133, .55, GOLD, NAVY)}`,

  blouse: () => `${woodHanger}
    <path d="M96 52 64 65q-9 4-12 12l-20 44 34 17 9-15q9 28 2 52l-9 90q0 7 7 7h90q7 0 7-7l-9-90q-7-24 2-52l9 15 34-17-20-44q-3-8-12-12l-32-13Z" fill="${WHITE}"/>
    <path d="M148 60q-4 70 4 212h13q7 0 7-7l-9-90q-7-24 2-52l9 15 34-17-20-44q-3-8-12-12Z" fill="${WHITE_SHADE}" opacity=".75"/>
    <path d="m35 114 35 17-4 7-34-17ZM205 114l-35 17 4 7 34-17Z" fill="${GOLD}"/>
    <path d="M75 123l5-26M165 123l-5-26M92 182q4 40-2 84M148 182q-4 40 2 84" fill="none" stroke="#c3d0e4" stroke-width="3" stroke-linecap="round"/>
    <path d="M98 51q22 12 44 0l-22 30Z" fill="#c3d0e4"/>
    <path d="M120 80v192" stroke="#c3d0e4" stroke-width="3"/>
    <path d="M98 49q-19 10-17 27 4 17 22 18 15-1 17-14ZM142 49q19 10 17 27-4 17-22 18-15-1-17-14Z" fill="${WHITE}" stroke="${GOLD}" stroke-width="4.5" stroke-linejoin="round"/>
    <path d="m120 84-15 15 3 40 12-14 12 14 3-40Z" fill="${NAVY}"/><path d="m113 82 14 0 3 12-10 6-10-6Z" fill="${NAVY_LIGHT}"/>
    <g fill="#b3c3da"><circle cx="126" cy="164" r="3"/><circle cx="126" cy="196" r="3"/><circle cx="126" cy="228" r="3"/><circle cx="126" cy="256" r="3"/></g>`,

  necktie: () => {
    const id = `tie-${++clips}`;
    return `${hook}
    <path d="M52 88 120 47l68 41Z" fill="none" stroke="${WIRE}" stroke-width="6" stroke-linejoin="round"/>
    <path d="M128 88h20l6 128-13 18-13-18Z" fill="${NAVY_DEEP}"/>
    <clipPath id="${id}"><path d="M96 84q0-7 7-7h27q7 0 7 7l13 160-33 38-33-38Z"/></clipPath>
    <g clip-path="url(#${id})"><path d="M70 60h100v240H70z" fill="${NAVY}"/>
      <path d="m70 150 100-60v15L70 165Zm0 50 100-60v15L70 215Zm0 50 100-60v15L70 265Zm0 50 100-60v15L70 315Z" fill="${GOLD}"/>
      <path d="m70 172 100-60v4L70 176Zm0 50 100-60v4L70 226Zm0 50 100-60v4L70 276Z" fill="#7fa3dd"/>
      <path d="M126 70h40v230h-49Z" fill="#000" opacity=".16"/></g>
    <path d="M94 84q0-8 9-8h27q9 0 9 8" fill="none" stroke="${NAVY_LIGHT}" stroke-width="4" stroke-linecap="round"/>`;
  },

  slacks: () => `${clipHanger}
    <path d="M74 66h92l13 212q0 5-5 5h-38q-5 0-6-5l-10-126-10 126q-1 5-6 5H66q-5 0-5-5Z" fill="${NAVY}"/>
    <path d="M120 66h46l13 212q0 5-5 5h-38q-5 0-6-5l-10-126Z" fill="${NAVY_DEEP}" opacity=".5"/>
    <path d="M74 66h92l1 16H73Z" fill="${NAVY_LIGHT}"/>
    <path d="M94 100l-8 176M146 100l8 176" stroke="#3c5592" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M120 82v44q-1 10-12 14M78 90q12 6 14 24M162 90q-12 6-14 24" fill="none" stroke="#3c5592" stroke-width="3" stroke-linecap="round"/>
    <path d="M88 64h6v20h-6zM146 64h6v20h-6z" fill="${NAVY_DEEP}"/><circle cx="120" cy="74" r="3.5" fill="#b9c8e2"/>
    <path d="M80 50h14v22H80zM146 50h14v22h-14z" fill="#6f83a3"/>`,

  skirt: () => `${clipHanger}
    <path d="M80 66h80l38 166q1 5-4 7-74 24-148 0-5-2-4-7Z" fill="${NAVY}"/>
    <path d="m91 82-24 162 23 6 14-168Zm32 0-3 174 24-2-7-172Zm29 0 24 160 20-6-31-154Z" fill="${NAVY_DEEP}" opacity=".6"/>
    <path d="M91 82 67 244M106 82l-15 168M121 82l-1 174M136 82l9 172M150 82l25 162" stroke="#3c5592" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M80 66h80l4 18H76Z" fill="${NAVY_LIGHT}"/><circle cx="150" cy="75" r="3.5" fill="#b9c8e2"/>
    <path d="M84 50h14v22H84zM142 50h14v22h-14z" fill="#6f83a3"/>`,

  shirt: () => `${woodHanger}
    <path d="${SHIRT}" fill="${BLUE}"/>
    <path d="M151 57q8 100-3 215h17q7 0 7-7V133l10 20 38-19-27-56q-4-9-13-13Z" fill="${BLUE_SHADE}" opacity=".7"/>
    ${sleeveFolds('#12429a')}
    <path d="M94 52q26 34 52 0l-7-4q-19 14-38 0Z" fill="#12429a"/>
    <path d="M92 53q28 40 56 0" fill="none" stroke="#6fa0f2" stroke-width="4"/>
    ${crest(120, 144, 2.1, GOLD, NAVY)}
    <path d="M94 192h52M104 203h32" stroke="${GOLD}" stroke-width="5" stroke-linecap="round"/>
    <path d="m24 126 40 20M216 126l-40 20M69 262h102" stroke="#12429a" stroke-width="2.5" stroke-dasharray="6 4"/>`,

  'pe-shirt': () => `${woodHanger}
    <path d="${SHIRT}" fill="${GOLD}"/>
    <path d="M94 52 60 65q-9 4-13 13L20 134l38 19 10-20 30-79ZM146 52l34 13q9 4 13 13l27 56-38 19-10-20-30-79Z" fill="${NAVY}"/>
    <path d="M68 133v132q0 7 7 7h13q-14-66-6-176ZM172 133v132q0 7-7 7h-13q14-66 6-176Z" fill="${NAVY}"/>
    <path d="M151 100q4 90-9 172h10q14-66 6-176Z" fill="${GOLD_SHADE}"/>
    <path d="m27 119 40 20M213 119l-40 20" stroke="${GOLD}" stroke-width="5"/>
    <path d="M96 51q24 8 48 0l-24 34Z" fill="${GOLD_SHADE}"/>
    <path d="m95 51 25 37 25-37" fill="none" stroke="${WHITE}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/>
    ${crest(138, 118, .7, NAVY, GOLD)}
    <path d="M97 178h46v12H97zM106 197h28v7h-28z" fill="${NAVY}"/>`,

  joggers: () => `${clipHanger}
    <path d="M72 66h96q12 100 6 196h-40l-14-108-14 108H66Q60 166 72 66Z" fill="${NAVY_LIGHT}"/>
    <path d="M120 66h48q12 100 6 196h-40l-14-108Z" fill="${NAVY}" opacity=".7"/>
    <path d="M72 66q-12 100-6 196h11Q72 166 83 66ZM168 66q12 100 6 196h-11q5-96-6-196Z" fill="${GOLD}"/>
    <path d="M71 66h98l1 17H70Z" fill="${NAVY}"/>
    <path d="M68 260h40l-2 20H72ZM132 260h40l-4 20h-34Z" fill="${NAVY}"/>
    <path d="M76 262l1 16M86 262l1 16M96 262v16M142 262v16M152 262l-1 16M162 262l-1 16" stroke="#3c5592" stroke-width="2.5"/>
    <path d="M114 78q-6 22-3 38M126 78q6 18 2 32" fill="none" stroke="${WHITE}" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M120 84v66M88 92q10 8 10 26M152 92q-10 8-10 26" fill="none" stroke="#4a65a6" stroke-width="3" stroke-linecap="round"/>
    <path d="M80 50h14v22H80zM146 50h14v22h-14z" fill="#6f83a3"/>`
};

/** Drawing for a product. Purely decorative: the name is always beside it. */
export function garment(kind) {
  const draw = pieces[kind] || pieces.shirt;
  return `<svg class="garment" viewBox="0 0 240 300" aria-hidden="true" focusable="false">${draw()}</svg>`;
}
