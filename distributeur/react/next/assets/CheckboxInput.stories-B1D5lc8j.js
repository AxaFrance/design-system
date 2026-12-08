import{n as e,r as t}from"./rolldown-runtime-sJBDdmOt.js";import{t as n}from"./jsx-runtime-MKhVqBIO.js";import{n as r,r as i}from"./iframe-5VbR7yfZ.js";import{n as a,t as o}from"./distributeur-experimental-Bqrcbg3D.js";var s=t({CardStory:()=>_,DefaultStory:()=>h,ErrorStatesStory:()=>x,ErrorStory:()=>y,StatesStory:()=>b,TextStory:()=>g,VerticalCardsStory:()=>v,__namedExportsOrder:()=>S,default:()=>m}),c,l,u,d,f,p,m,h,g,_,v,y,b,x,S;function C(){return(C=e((()=>{o(),r(),c=n(),{fn:l}=__STORYBOOK_MODULE_TEST__,u=[{name:`transport`,value:`train`,label:`Train`,onChange:l()},{name:`transport`,value:`bike`,label:`Bike`,onChange:l()},{name:`transport`,value:`car`,label:`Car`,onChange:l()}],d=[{...u[0],action:`Recommended for long trips`},{...u[1]},u[2]],f=[{...u[0],label:`Default`},{...u[1],label:`Selected`,defaultChecked:!0},{...u[2],label:`Disabled`,disabled:!0},{name:`transport`,value:`disabled-selected`,label:`Selected disabled`,disabled:!0,defaultChecked:!0}],p=e=>(0,c.jsx)(c.Fragment,{children:[`button`,`text`,`card`].map(t=>(0,c.jsx)(a,{...e,variant:t,label:t},t))}),m=i.type().meta({title:`Experimental/Form/Checkbox/CheckboxInput`,component:a,argTypes:{variant:{options:[`button`,`text`,`card`],control:{type:`inline-radio`}},orientation:{options:[`horizontal`,`vertical`],control:{type:`inline-radio`}},labelPosition:{options:[`centerLeft`,`topLeft`,`above`],control:{type:`inline-radio`}},options:{table:{disable:!0}}},args:{label:`Transport`,helpMessage:`Choose one or more options`,options:u}}),h=m.story({name:`Playground`}),g=m.story({name:`Text variant`,args:{variant:`text`}}),_=m.story({name:`Card variant`,args:{variant:`card`,options:d}}),v=m.story({name:`Stacked cards`,args:{variant:`card`,options:d,orientation:`vertical`}}),y=m.story({name:`Error`,args:{required:!0,errorMessage:`Select at least one option`}}),b=m.story({name:`States`,render:p,args:{options:f}}),x=m.story({name:`Error states`,render:p,args:{options:f,errorMessage:`Select at least one option`}}),S=[`DefaultStory`,`TextStory`,`CardStory`,`VerticalCardsStory`,`ErrorStory`,`StatesStory`,`ErrorStatesStory`],h.input.parameters={...h.input.parameters,docs:{...h.input.parameters?.docs,source:{originalSource:`meta.story({
  name: "Playground"
})`,...h.input.parameters?.docs?.source}}},g.input.parameters={...g.input.parameters,docs:{...g.input.parameters?.docs,source:{originalSource:`meta.story({
  name: "Text variant",
  args: {
    variant: "text"
  }
})`,...g.input.parameters?.docs?.source}}},_.input.parameters={..._.input.parameters,docs:{..._.input.parameters?.docs,source:{originalSource:`meta.story({
  name: "Card variant",
  args: {
    variant: "card",
    options: cardOptions
  }
})`,..._.input.parameters?.docs?.source}}},v.input.parameters={...v.input.parameters,docs:{...v.input.parameters?.docs,source:{originalSource:`meta.story({
  name: "Stacked cards",
  args: {
    variant: "card",
    options: cardOptions,
    orientation: "vertical"
  }
})`,...v.input.parameters?.docs?.source}}},y.input.parameters={...y.input.parameters,docs:{...y.input.parameters?.docs,source:{originalSource:`meta.story({
  name: "Error",
  args: {
    required: true,
    errorMessage: "Select at least one option"
  }
})`,...y.input.parameters?.docs?.source}}},b.input.parameters={...b.input.parameters,docs:{...b.input.parameters?.docs,source:{originalSource:`meta.story({
  name: "States",
  render: renderVariants,
  args: {
    options: stateOptions
  }
})`,...b.input.parameters?.docs?.source}}},x.input.parameters={...x.input.parameters,docs:{...x.input.parameters?.docs,source:{originalSource:`meta.story({
  name: "Error states",
  render: renderVariants,
  args: {
    options: stateOptions,
    errorMessage: "Select at least one option"
  }
})`,...x.input.parameters?.docs?.source}}}})))()}export{b as a,C as c,y as i,s as n,g as o,x as r,v as s,_ as t};