import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{t}from"./jsx-runtime-MKhVqBIO.js";import{_ as n,c as r,d as i,f as a,g as o,h as s,l as c,m as l}from"./iframe-DLCFMcFf.js";import{a as u,c as d,i as f,n as p,o as m,r as h,s as g,t as _}from"./TextareaInput.stories-1Mb2t7iW.js";function v(e){let t={code:`code`,h2:`h2`,h3:`h3`,p:`p`,pre:`pre`,strong:`strong`,...n(),...e.components};return(0,b.jsxs)(b.Fragment,{children:[(0,b.jsx)(i,{of:m,title:`Form/Experimental/TextareaInput`}),`
`,(0,b.jsx)(l,{}),`
`,(0,b.jsx)(t.h2,{id:`️-experimental-component`,children:`⚠️ Experimental component`}),`
`,(0,b.jsxs)(t.p,{children:[(0,b.jsx)(t.code,{children:`TextareaInput`}),` is experimental and its API may change in a future release.
It is available from the experimental Distributeur entry point:`]}),`
`,(0,b.jsx)(t.pre,{children:(0,b.jsx)(t.code,{className:`language-tsx`,children:`import { TextareaInput } from "@axa-fr/canopee-react/distributeur/experimental";
`})}),`
`,(0,b.jsx)(t.h2,{id:`playground`,children:`Playground`}),`
`,(0,b.jsx)(a,{}),`
`,(0,b.jsx)(c,{}),`
`,(0,b.jsx)(t.p,{children:`Use the Controls panel to explore the label, messages, state, and native
textarea attributes. The default example is uncontrolled so you can type in it
without a Storybook control overriding your edits.`}),`
`,(0,b.jsx)(t.h2,{id:`usage`,children:`Usage`}),`
`,(0,b.jsx)(t.pre,{children:(0,b.jsx)(t.code,{className:`language-tsx`,children:`import { TextareaInput } from "@axa-fr/canopee-react/distributeur/experimental";

<form className="af-form">
  <TextareaInput
    label="Describe your request"
    helpMessage="Include the details we need to assist you."
    rows={5}
    defaultValue="I need help with..."
  />
</form>;
`})}),`
`,(0,b.jsxs)(t.p,{children:[`Use `,(0,b.jsx)(t.code,{children:`defaultValue`}),` for an uncontrolled field. For a controlled field, pass
`,(0,b.jsx)(t.code,{children:`value`}),` and update it in `,(0,b.jsx)(t.code,{children:`onChange`}),`; otherwise the controlled value will not
change as the user types.`]}),`
`,(0,b.jsx)(t.h2,{id:`labels-and-messages`,children:`Labels and messages`}),`
`,(0,b.jsxs)(t.p,{children:[`Provide a clear `,(0,b.jsx)(t.code,{children:`label`}),` for every field. `,(0,b.jsx)(t.code,{children:`labelPosition`}),` supports `,(0,b.jsx)(t.code,{children:`topLeft`}),`
(the default), `,(0,b.jsx)(t.code,{children:`centerLeft`}),`, and `,(0,b.jsx)(t.code,{children:`above`}),`. Set `,(0,b.jsx)(t.code,{children:`required`}),` when the field is
mandatory; it uses the native textarea required behavior. Use `,(0,b.jsx)(t.code,{children:`helpMessage`}),` for
instructions and `,(0,b.jsx)(t.code,{children:`errorMessage`}),` for a concise, actionable error. Keep errors
available as text rather than communicating them only through color. The
textarea references both messages via `,(0,b.jsx)(t.code,{children:`aria-describedby`}),` and is marked
`,(0,b.jsx)(t.code,{children:`aria-invalid`}),` when an error is present. Manage when to display an error in
your form; `,(0,b.jsx)(t.code,{children:`errorMessage`}),` does not replace native form validation.`]}),`
`,(0,b.jsx)(t.h2,{id:`native-textarea-behavior`,children:`Native textarea behavior`}),`
`,(0,b.jsxs)(t.p,{children:[(0,b.jsx)(t.code,{children:`rows`}),`, `,(0,b.jsx)(t.code,{children:`cols`}),`, and `,(0,b.jsx)(t.code,{children:`maxLength`}),` are native textarea attributes. Setting
`,(0,b.jsx)(t.code,{children:`maxLength`}),` limits input length but does `,(0,b.jsx)(t.strong,{children:`not`}),` add an automatic character
counter. Textareas accept line breaks with the keyboard's normal Enter/newline
behavior and can be resized vertically.`]}),`
`,(0,b.jsxs)(t.p,{children:[`The textarea has a minimum width of `,(0,b.jsx)(t.code,{children:`45rem`}),` (720px with a 16px root font size).
Allow enough horizontal space for the field, its label and any right-hand
content. The native `,(0,b.jsx)(t.code,{children:`cols`}),` attribute does not shrink the field below this CSS
minimum width.`]}),`
`,(0,b.jsxs)(t.p,{children:[(0,b.jsx)(t.code,{children:`disabled`}),` prevents interaction; `,(0,b.jsx)(t.code,{children:`readOnly`}),` keeps the value selectable while
preventing edits. `,(0,b.jsx)(t.code,{children:`onChange`}),` receives the native textarea change event, and a
ref can be used to access the underlying textarea element.`]}),`
`,(0,b.jsx)(t.h2,{id:`examples`,children:`Examples`}),`
`,(0,b.jsx)(t.h3,{id:`label-above-the-field`,children:`Label above the field`}),`
`,(0,b.jsx)(r,{of:_}),`
`,(0,b.jsx)(t.h3,{id:`help-button-on-the-right`,children:`Help button on the right`}),`
`,(0,b.jsxs)(t.p,{children:[`Pass a `,(0,b.jsx)(t.code,{children:`HelpButton`}),` through `,(0,b.jsx)(t.code,{children:`contentRight`}),` to display a contextual help button to the
right of the textarea. Its children are the popover content; clicking the button
opens the help text.`]}),`
`,(0,b.jsx)(t.pre,{children:(0,b.jsx)(t.code,{className:`language-tsx`,children:`import { HelpButton } from "@axa-fr/canopee-react/distributeur";
import { TextareaInput } from "@axa-fr/canopee-react/distributeur/experimental";

<form className="af-form">
  <TextareaInput
    label="Share your feedback"
    rows={4}
    contentRight={
      <HelpButton mode="click">
        Describe your experience without including personal information.
      </HelpButton>
    }
  />
</form>;
`})}),`
`,(0,b.jsx)(r,{of:g}),`
`,(0,b.jsx)(t.h3,{id:`error-with-help-text`,children:`Error with help text`}),`
`,(0,b.jsx)(r,{of:f}),`
`,(0,b.jsx)(t.h3,{id:`disabled-and-read-only`,children:`Disabled and read-only`}),`
`,(0,b.jsx)(r,{of:h}),`
`,(0,b.jsx)(r,{of:u}),`
`,(0,b.jsx)(t.h3,{id:`native-character-limit-and-rows`,children:`Native character limit and rows`}),`
`,(0,b.jsx)(r,{of:p})]})}function y(e={}){let{wrapper:t}={...n(),...e.components};return t?(0,b.jsx)(t,{...e,children:(0,b.jsx)(v,{...e})}):v(e)}var b;function x(){return(x=e((()=>{b=t(),o(),s(),d()})))()}x();export{y as default};