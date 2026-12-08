import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{t}from"./jsx-runtime-MKhVqBIO.js";import{_ as n,c as r,d as i,f as a,g as o,h as s,l as c,m as l}from"./iframe-C_ZOcPvD.js";import{a as u,c as d,i as f,n as p,o as m,r as h,s as g,t as _}from"./CheckboxInput.stories-CORUoULO.js";import{i as v,n as y,r as b}from"./CheckboxButton.stories-D9LlGZ6A.js";import{a as x,i as S,n as C,o as w,r as T,s as E}from"./CheckboxCard.stories-YNkHkhgg.js";import{a as D,i as O,o as k,r as A,s as j,t as M}from"./CheckboxGroup.stories-BdTNuLsi.js";import{i as N,n as P,r as F}from"./CheckboxItem.stories-BUmC65dK.js";import{i as I,n as L,r as R}from"./CheckboxText.stories-DCS5oqZ7.js";function z(e){let t={a:`a`,code:`code`,h2:`h2`,h3:`h3`,li:`li`,p:`p`,pre:`pre`,ul:`ul`,...n(),...e.components};return(0,V.jsxs)(V.Fragment,{children:[(0,V.jsx)(i,{of:p}),`
`,(0,V.jsx)(l,{}),`
`,(0,V.jsx)(t.h2,{id:`experimental-components`,children:`Experimental components`}),`
`,(0,V.jsxs)(t.p,{children:[`These components may evolve. Import them from
`,(0,V.jsx)(t.code,{children:`@axa-fr/canopee-react/distributeur/experimental`}),`; the stable CheckboxInput is unchanged.`]}),`
`,(0,V.jsxs)(t.p,{children:[`Use `,(0,V.jsx)(t.code,{children:`CheckboxInput`}),` for a complete field with a label, options and help/error messages.
Unlike RadioInput, each option can be checked and unchecked independently, even with the same `,(0,V.jsx)(t.code,{children:`name`}),`.`]}),`
`,(0,V.jsx)(a,{}),`
`,(0,V.jsx)(c,{}),`
`,(0,V.jsx)(t.pre,{children:(0,V.jsx)(t.code,{className:`language-tsx`,children:`import { CheckboxInput } from "@axa-fr/canopee-react/distributeur/experimental";

<CheckboxInput
  label="Transport"
  helpMessage="Choose one or more options"
  options={[
    {
      name: "transport",
      value: "train",
      label: "Train",
      onChange: handleChange,
    },
    { name: "transport", value: "bike", label: "Bike", onChange: handleChange },
  ]}
/>;
`})}),`
`,(0,V.jsx)(t.h2,{id:`variants`,children:`Variants`}),`
`,(0,V.jsxs)(t.ul,{children:[`
`,(0,V.jsxs)(t.li,{children:[(0,V.jsx)(t.code,{children:`button`}),` (default): compact buttons, with a checkbox to the left of the label.`]}),`
`,(0,V.jsxs)(t.li,{children:[(0,V.jsx)(t.code,{children:`text`}),`: a checkbox and its text label.`]}),`
`,(0,V.jsxs)(t.li,{children:[(0,V.jsx)(t.code,{children:`card`}),`: visual choices with optional `,(0,V.jsx)(t.code,{children:`icon`}),` and secondary `,(0,V.jsx)(t.code,{children:`action`}),` content.`]}),`
`]}),`
`,(0,V.jsxs)(t.p,{children:[`CheckboxButton and RadioButton share their base colors, border and interaction
states through `,(0,V.jsx)(t.code,{children:`SelectionButton.css`}),`. Their layout and selected background remain
specific to each component.`]}),`
`,(0,V.jsx)(r,{of:m}),`
`,(0,V.jsx)(r,{of:_}),`
`,(0,V.jsx)(t.h2,{id:`layout`,children:`Layout`}),`
`,(0,V.jsxs)(t.p,{children:[`As with the experimental RadioInput, `,(0,V.jsx)(t.code,{children:`orientation`}),` describes the group layout:`]}),`
`,(0,V.jsxs)(t.ul,{children:[`
`,(0,V.jsxs)(t.li,{children:[(0,V.jsx)(t.code,{children:`horizontal`}),` (default for button and card): a row of options, or a responsive grid of upright cards.`]}),`
`,(0,V.jsxs)(t.li,{children:[(0,V.jsx)(t.code,{children:`vertical`}),` (default for text): stacked options, or wide cards with their content arranged in a row.`]}),`
`]}),`
`,(0,V.jsxs)(t.p,{children:[`CheckboxGroup and RadioGroup delegate layout classes to SelectionGroup.
The shared `,(0,V.jsx)(t.code,{children:`af-selection-card`}),` class and its orientation/variant modifiers belong
to the group, not individual cards. Only card groups use the shared grid layout.`]}),`
`,(0,V.jsx)(t.p,{children:`RadioCard and CheckboxCard use the same internal SelectionCard markup and styles;
only the native selection control differs. Each card spans two rows: the card
itself and its optional action. Stacked cards use a single 16px spacing between
cards and actions, including when an action is absent.`}),`
`,(0,V.jsxs)(t.p,{children:[`For cards, this group orientation is distinct from the visual card orientation
described in Zeroheight. `,(0,V.jsx)(t.code,{children:`labelPosition="above"`}),` places the field label above the group;
`,(0,V.jsx)(t.code,{children:`topLeft`}),` aligns it to the top left.`]}),`
`,(0,V.jsx)(r,{of:g}),`
`,(0,V.jsx)(t.h2,{id:`component-stories`,children:`Component stories`}),`
`,(0,V.jsx)(t.h3,{id:`checkboxgroup`,children:`CheckboxGroup`}),`
`,(0,V.jsx)(t.p,{children:`Compose options directly when field-level labels and messages are handled elsewhere.
The variant control renders matching button, text or card options in both orientations.`}),`
`,(0,V.jsx)(r,{of:A}),`
`,(0,V.jsx)(r,{of:k}),`
`,(0,V.jsx)(r,{of:O}),`
`,(0,V.jsx)(r,{of:M}),`
`,(0,V.jsx)(r,{of:D}),`
`,(0,V.jsx)(t.h3,{id:`checkboxbutton`,children:`CheckboxButton`}),`
`,(0,V.jsx)(r,{of:y}),`
`,(0,V.jsx)(r,{of:b}),`
`,(0,V.jsx)(t.h3,{id:`checkboxtext`,children:`CheckboxText`}),`
`,(0,V.jsx)(r,{of:L}),`
`,(0,V.jsx)(r,{of:R}),`
`,(0,V.jsx)(t.h3,{id:`checkboxcard`,children:`CheckboxCard`}),`
`,(0,V.jsx)(r,{of:C}),`
`,(0,V.jsx)(r,{of:w}),`
`,(0,V.jsx)(r,{of:x}),`
`,(0,V.jsx)(r,{of:S}),`
`,(0,V.jsx)(r,{of:T}),`
`,(0,V.jsx)(t.h3,{id:`checkboxitem`,children:`CheckboxItem`}),`
`,(0,V.jsx)(t.p,{children:`The low-level input stories use an accessible name without adding a visible label.
Use a visible label in forms, or the appropriate text/button/card component.`}),`
`,(0,V.jsx)(r,{of:P}),`
`,(0,V.jsx)(r,{of:F}),`
`,(0,V.jsx)(t.h2,{id:`state-and-accessibility`,children:`State and accessibility`}),`
`,(0,V.jsxs)(t.ul,{children:[`
`,(0,V.jsxs)(t.li,{children:[`Options are unchecked by default. Use `,(0,V.jsx)(t.code,{children:`defaultChecked`}),` for uncontrolled initial state,
or `,(0,V.jsx)(t.code,{children:`checked`}),` with `,(0,V.jsx)(t.code,{children:`onChange`}),` for controlled state.`]}),`
`,(0,V.jsxs)(t.li,{children:[`Option `,(0,V.jsx)(t.code,{children:`onChange`}),` receives the native React input change event.`]}),`
`,(0,V.jsxs)(t.li,{children:[(0,V.jsx)(t.code,{children:`disabled`}),` is set per option. A checked disabled option remains checked.`]}),`
`,(0,V.jsx)(t.li,{children:`Option ids are generated from the field id, option name and value when omitted.
Valueless options use their index instead. Supply unique explicit ids for repeated
name/value pairs, or valueless options that can be reordered.`}),`
`,(0,V.jsx)(t.li,{children:`The fieldset is named by its label; help and error messages describe the group and every option.`}),`
`,(0,V.jsxs)(t.li,{children:[(0,V.jsx)(t.code,{children:`errorMessage`}),` marks every option as invalid. `,(0,V.jsx)(t.code,{children:`required`}),` adds a visual indicator only,
like RadioInput; group validation remains the application's responsibility.`]}),`
`,(0,V.jsx)(t.li,{children:`Each enabled option is reachable with Tab and toggled with Space.`}),`
`,(0,V.jsxs)(t.li,{children:[`Low-level composition is available through `,(0,V.jsx)(t.code,{children:`CheckboxGroup`}),`, `,(0,V.jsx)(t.code,{children:`CheckboxButton`}),`,
`,(0,V.jsx)(t.code,{children:`CheckboxText`}),`, `,(0,V.jsx)(t.code,{children:`CheckboxCard`}),` and `,(0,V.jsx)(t.code,{children:`CheckboxItem`}),`. Always provide an accessible label.`]}),`
`]}),`
`,(0,V.jsx)(r,{of:f}),`
`,(0,V.jsx)(r,{of:u}),`
`,(0,V.jsx)(r,{of:h}),`
`,(0,V.jsx)(t.h2,{id:`zeroheight-guidance`,children:`Zeroheight guidance`}),`
`,(0,V.jsx)(t.p,{children:`Prefer these components for up to five visible options; use Multi Select for larger lists.
This is a usage recommendation, not a limit enforced by the component.
Use RadioInput or Select when only one answer is allowed.`}),`
`,(0,V.jsxs)(t.ul,{children:[`
`,(0,V.jsx)(t.li,{children:(0,V.jsx)(t.a,{href:`https://zeroheight.com/4b1e27a45/v/latest/p/399dba-checkbox`,rel:`nofollow`,children:`Checkbox`})}),`
`,(0,V.jsx)(t.li,{children:(0,V.jsx)(t.a,{href:`https://zeroheight.com/4b1e27a45/v/latest/p/668d93-checkbox-button`,rel:`nofollow`,children:`Checkbox Button`})}),`
`,(0,V.jsx)(t.li,{children:(0,V.jsx)(t.a,{href:`https://zeroheight.com/4b1e27a45/v/latest/p/999fe9-checkbox-text`,rel:`nofollow`,children:`Checkbox Text`})}),`
`,(0,V.jsx)(t.li,{children:(0,V.jsx)(t.a,{href:`https://zeroheight.com/4b1e27a45/v/latest/p/03f0e2-checkbox-card`,rel:`nofollow`,children:`Checkbox Card`})}),`
`]})]})}function B(e={}){let{wrapper:t}={...n(),...e.components};return t?(0,V.jsx)(t,{...e,children:(0,V.jsx)(z,{...e})}):z(e)}var V;function H(){return(H=e((()=>{V=t(),o(),s(),d(),v(),E(),j(),N(),I()})))()}H();export{B as default};