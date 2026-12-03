import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{t}from"./jsx-runtime-MKhVqBIO.js";import{_ as n,c as r,d as i,g as a,h as o,l as s}from"./iframe-DLCFMcFf.js";import{a as c,i as l,n as u,r as d,t as f}from"./FileDownload.stories-BxsdeWjO.js";function p(e){let t={code:`code`,h2:`h2`,h3:`h3`,h4:`h4`,p:`p`,pre:`pre`,...n(),...e.components};return(0,h.jsxs)(h.Fragment,{children:[(0,h.jsx)(i,{of:f}),`
`,(0,h.jsx)(t.h2,{id:`filedownload`,children:`FileDownload`}),`
`,(0,h.jsx)(t.p,{children:`The FileDownload component allows users to download or consult documents with optional status indicators and custom icons.`}),`
`,(0,h.jsx)(t.h3,{id:`import`,children:`Import`}),`
`,(0,h.jsx)(t.pre,{children:(0,h.jsx)(t.code,{className:`language-tsx`,children:`import { FileDownload } from "@axa-fr/canopee-react/distributeur";
`})}),`
`,(0,h.jsx)(t.h3,{id:`use`,children:`Use`}),`
`,(0,h.jsx)(t.h4,{id:`basic-example`,children:`Basic Example`}),`
`,(0,h.jsx)(r,{of:u}),`
`,(0,h.jsx)(s,{of:u}),`
`,(0,h.jsx)(t.pre,{children:(0,h.jsx)(t.code,{className:`language-tsx`,children:`export const FileDownloadExample = () => (
  <FileDownload
    label="Mon superbe document"
    fileName="mon-superbe-document.pdf"
    status="En cours"
    consultButtonLabel="Consulter"
    downloadButtonLabel="Télécharger"
    onConsult={async () => {
      // handle consult
    }}
    onDownload={async () => {
      // handle download
    }}
  />
);
`})}),`
`,(0,h.jsx)(t.h2,{id:`variations`,children:`Variations`}),`
`,(0,h.jsx)(t.p,{children:`Action buttons require a callback to be displayed`}),`
`,(0,h.jsx)(r,{of:l}),`
`,(0,h.jsx)(r,{of:d}),`
`,(0,h.jsx)(t.h2,{id:`props`,children:`Props`}),`
`,(0,h.jsx)(t.h3,{id:`label-required`,children:`label (required)`}),`
`,(0,h.jsx)(t.p,{children:`The main title of the document. Always displayed.`}),`
`,(0,h.jsx)(t.h3,{id:`filename-optional`,children:`fileName (optional)`}),`
`,(0,h.jsx)(t.p,{children:`The name of the document file. Displayed below the label in smaller text.`}),`
`,(0,h.jsx)(t.h3,{id:`status-optional`,children:`status (optional)`}),`
`,(0,h.jsx)(t.p,{children:`A status badge displayed to the right of the label. Examples: "En cours", "Validé", "Expiré".`}),`
`,(0,h.jsx)(t.h3,{id:`iconsrc-optional`,children:`iconSrc (optional)`}),`
`,(0,h.jsx)(t.p,{children:`Custom icon SVG source.`}),`
`,(0,h.jsx)(t.h3,{id:`classname-optional`,children:`className (optional)`}),`
`,(0,h.jsxs)(t.p,{children:[`Additional class name appended to the root element without replacing `,(0,h.jsx)(t.code,{children:`af-file-download`}),`.`]}),`
`,(0,h.jsx)(t.h3,{id:`consultdisabled-optional`,children:`consultDisabled (optional)`}),`
`,(0,h.jsx)(t.p,{children:`Disables the consult button when it is displayed.`}),`
`,(0,h.jsx)(t.h3,{id:`downloaddisabled-optional`,children:`downloadDisabled (optional)`}),`
`,(0,h.jsx)(t.p,{children:`Disables the download button when it is displayed.`}),`
`,(0,h.jsx)(t.h3,{id:`consultbuttonlabel-optional`,children:`consultButtonLabel (optional)`}),`
`,(0,h.jsx)(t.p,{children:`Custom label for the consult button. Defaults to "Consulter".`}),`
`,(0,h.jsx)(t.h3,{id:`downloadbuttonlabel-optional`,children:`downloadButtonLabel (optional)`}),`
`,(0,h.jsx)(t.p,{children:`Custom label for the download button. Defaults to "Télécharger".`}),`
`,(0,h.jsx)(t.h3,{id:`onconsult-optional`,children:`onConsult (optional)`}),`
`,(0,h.jsx)(t.p,{children:`Callback function triggered when the "Consulter" button is clicked. Must return a Promise.`}),`
`,(0,h.jsx)(t.h3,{id:`ondownload-optional`,children:`onDownload (optional)`}),`
`,(0,h.jsx)(t.p,{children:`Callback function triggered when the "Télécharger" button is clicked. Must return a Promise.`})]})}function m(e={}){let{wrapper:t}={...n(),...e.components};return t?(0,h.jsx)(t,{...e,children:(0,h.jsx)(p,{...e})}):p(e)}var h;function g(){return(g=e((()=>{h=t(),a(),o(),c()})))()}g();export{m as default};