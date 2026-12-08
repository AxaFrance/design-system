import{n as e,r as t}from"./rolldown-runtime-sJBDdmOt.js";import{t as n}from"./jsx-runtime-MKhVqBIO.js";import{n as r,r as i}from"./iframe-5VbR7yfZ.js";import{Ht as a,Yn as o,en as s,m as c,t as l,tr as u}from"./distributeur-BFaKF8eG.js";var d=t({ContentVariant:()=>h,FullScreenVariant:()=>g,InlineVariant:()=>m,__namedExportsOrder:()=>_,default:()=>p}),f,p,m,h,g,_;function v(){return(v=e((()=>{l(),r(),f=n(),p=i.meta({component:c,title:`Components/Loader`,parameters:{layout:`fullscreen`}}),m=p.story({name:`Loader - variant inline`,render:({...e})=>(0,f.jsx)(c,{...e}),args:{variant:`inline`,text:`Recherche en cours`}}),h=p.story({name:`Loader - variant content`,render:()=>(0,f.jsxs)(`div`,{children:[(0,f.jsx)(a,{children:`Contenu secondaire en cours de chargement`}),(0,f.jsx)(c,{variant:`content`,text:`Recherche en cours`})]})}),g=p.story({name:`Loader - variant fullscreen`,render:()=>(0,f.jsx)(c,{variant:`fullscreen`,text:`Recherche en cours`,children:(0,f.jsxs)(`form`,{children:[(0,f.jsx)(a,{children:`A form asking for your name`}),(0,f.jsx)(s,{label:`name`,message:`error`,messageType:o.error}),(0,f.jsx)(u,{children:`Send`})]})})}),_=[`InlineVariant`,`ContentVariant`,`FullScreenVariant`],m.input.parameters={...m.input.parameters,docs:{...m.input.parameters?.docs,source:{originalSource:`meta.story({
  name: "Loader - variant inline",
  render: ({
    ...args
  }) => <Loader {...args} />,
  args: {
    variant: "inline",
    text: "Recherche en cours"
  }
})`,...m.input.parameters?.docs?.source}}},h.input.parameters={...h.input.parameters,docs:{...h.input.parameters?.docs,source:{originalSource:`meta.story({
  name: "Loader - variant content",
  render: () => <div>
      <Title>Contenu secondaire en cours de chargement</Title>
      <Loader variant="content" text="Recherche en cours" />
    </div>
})`,...h.input.parameters?.docs?.source}}},g.input.parameters={...g.input.parameters,docs:{...g.input.parameters?.docs,source:{originalSource:`meta.story({
  name: "Loader - variant fullscreen",
  render: () => <Loader variant="fullscreen" text="Recherche en cours">
      <form>
        <Title>A form asking for your name</Title>
        <TextInput label="name" message="error" messageType={MessageTypes.error} />
        <Button>Send</Button>
      </form>
    </Loader>
})`,...g.input.parameters?.docs?.source}}}})))()}export{v as a,d as i,g as n,m as r,h as t};