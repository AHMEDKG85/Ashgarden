// Small pen illustrations for the category index. The gallery itself uses
// the game meshes rendered by stage.js.
const drawings={
  designs:`<g transform="rotate(13 24 24)"><path d="M10 7q0-3 4-3h25v33H14q-4 0-4 4V7m0 34q0 3 4 3h25m-24-7V4m22 33v7M15 40h20"/>
    <path d="M27 10q1 10 8 10-7 1-8 11-1-10-8-11 7 0 8-10zm-6 4 2 2m8 8 2 2m-1-12-2 2m-7 8-2 2"/></g>`,
  shaft:`<path d="M6 45Q16 25 38 9M12 35C5 27 11 22 10 16q8 7 2 19zm7-9C15 19 21 12 21 12s4 9-2 14zm-1 2q10-5 17 1-12 6-17-1zm8-8q9-6 16-2-9 7-16 2zm4-4Q30 6 43 3q-3 10-13 13zM9 39q10-6 15 0-7 3-15 0z"/>`,
  head:`<path d="M20 39Q5 33 6 10q2 14 16 18M28 39q15-6 14-29-3 14-16 18M18 37h12l-2 6h-8zm6-32 6 10-6 11-6-11zM24 5v21M18 15h12m-9 19 3-4 3 4-3 3zM7 26q3 8 10 11m24-11q-3 8-10 11"/>`,
  core:`<path d="M4 17 14 6h20l10 11-20 26zM4 17h40M14 6l2 11 8 26 8-26 2-11M16 17l8-11 8 11M24 6H14"/>`,
  finish:`<ellipse cx="24" cy="12" rx="19" ry="6"/><ellipse cx="24" cy="12" rx="15" ry="3.4"/>
    <path d="M5 12v22c0 10 38 10 38 0V12M5 16c0 10 38 10 38 0M5 30c0 10 38 10 38 0M24 24l4 6-4 5-4-5zM18 29q-1-6-6-4t0 6q3 0 2-3m16 1q1-6 6-4t0 6q-3 0-2-3"/>`,
  rack:`<path d="M10 4q7 5 2 10L37 43M4 9q3 7 8 5M38 4q-7 5-2 10L11 43M44 9q-3 7-8 5M13 18l4-3m14 0 4 3M7 7l3 3m31-3-3 3M19 39h10m-5-15v-9m-4 4h8"/>`,
};
export function icon(category){
  return '<svg aria-hidden="true" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.38" stroke-linecap="round" stroke-linejoin="round">'+drawings[category]+'</svg>';
}
