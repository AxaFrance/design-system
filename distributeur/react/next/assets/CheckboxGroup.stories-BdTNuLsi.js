import{n as e,r as t}from"./rolldown-runtime-sJBDdmOt.js";import{t as n}from"./jsx-runtime-MKhVqBIO.js";import{n as r,r as i}from"./iframe-C_ZOcPvD.js";import{c as a,i as o,o as s,t as c,u as l}from"./distributeur-experimental-Bqrcbg3D.js";var u=t({CardsStory:()=>y,HorizontalStory:()=>g,TextStory:()=>v,VerticalCardsStory:()=>b,VerticalStory:()=>_,__namedExportsOrder:()=>x,default:()=>h}),d,f,p,m,h,g,_,v,y,b,x;function S(){return(S=e((()=>{c(),r(),d=n(),{fn:f}=__STORYBOOK_MODULE_TEST__,p=f(),m=({orientation:e=`horizontal`,variant:t=`button`,...n})=>(0,d.jsx)(s,{...n,orientation:e,variant:t,children:[`option1`,`option2`,`option3`].map((n,r)=>{let i={id:`checkbox-group-${e}-${t}-${n}`,name:`group-example`,value:n,label:`Option ${r+1}`,onChange:p};return t===`card`?(0,d.jsx)(a,{...i,orientation:e},n):t===`text`?(0,d.jsx)(o,{...i},n):(0,d.jsx)(l,{...i},n)})}),h=i.meta({title:`Experimental/Form/Checkbox/CheckboxGroup`,component:m,argTypes:{orientation:{control:`inline-radio`,options:[`horizontal`,`vertical`]},variant:{control:`inline-radio`,options:[`button`,`text`,`card`]}},args:{orientation:`horizontal`,variant:`button`}}),g=h.story({name:`Horizontal`,render:m}),_=h.story({name:`Vertical`,render:m,args:{orientation:`vertical`}}),v=h.story({name:`Text`,render:m,args:{variant:`text`,orientation:`vertical`}}),y=h.story({name:`Cards`,render:m,args:{variant:`card`}}),b=h.story({name:`Stacked cards`,render:m,args:{variant:`card`,orientation:`vertical`}}),x=[`HorizontalStory`,`VerticalStory`,`TextStory`,`CardsStory`,`VerticalCardsStory`],g.input.parameters={...g.input.parameters,docs:{...g.input.parameters?.docs,source:{originalSource:`meta.story({
  name: "Horizontal",
  render: renderGroup
})`,...g.input.parameters?.docs?.source}}},_.input.parameters={..._.input.parameters,docs:{..._.input.parameters?.docs,source:{originalSource:`meta.story({
  name: "Vertical",
  render: renderGroup,
  args: {
    orientation: "vertical"
  }
})`,..._.input.parameters?.docs?.source}}},v.input.parameters={...v.input.parameters,docs:{...v.input.parameters?.docs,source:{originalSource:`meta.story({
  name: "Text",
  render: renderGroup,
  args: {
    variant: "text",
    orientation: "vertical"
  }
})`,...v.input.parameters?.docs?.source}}},y.input.parameters={...y.input.parameters,docs:{...y.input.parameters?.docs,source:{originalSource:`meta.story({
  name: "Cards",
  render: renderGroup,
  args: {
    variant: "card"
  }
})`,...y.input.parameters?.docs?.source}}},b.input.parameters={...b.input.parameters,docs:{...b.input.parameters?.docs,source:{originalSource:`meta.story({
  name: "Stacked cards",
  render: renderGroup,
  args: {
    variant: "card",
    orientation: "vertical"
  }
})`,...b.input.parameters?.docs?.source}}}})))()}export{b as a,v as i,u as n,_ as o,g as r,S as s,y as t};