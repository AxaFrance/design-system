import{n as e,r as t}from"./rolldown-runtime-sJBDdmOt.js";import{t as n}from"./jsx-runtime-MKhVqBIO.js";import{n as r,r as i}from"./iframe-DLCFMcFf.js";import{t as a,u as o}from"./distributeur-experimental-Bqrcbg3D.js";import{n as s,t as c}from"./_checkboxOptions-DrIZqO5D.js";var l=t({DefaultStory:()=>p,States:()=>m,__namedExportsOrder:()=>h,default:()=>f}),u,d,f,p,m,h;function g(){return(g=e((()=>{a(),r(),s(),u=n(),{fn:d}=__STORYBOOK_MODULE_TEST__,f=i.meta({title:`Experimental/Form/Checkbox/CheckboxButton`,component:o,argTypes:{"aria-invalid":{control:`boolean`,name:`aria-invalid`}},args:{id:`checkbox-button`,name:`example`,value:`option1`,label:`Option 1`,onChange:d()}}),p=f.story({name:`Default`}),m=f.story({name:`States`,render:({onChange:e})=>(0,u.jsx)(`div`,{style:{display:`flex`,flexDirection:`column`,gap:`1rem`,alignItems:`flex-start`},children:c.map(t=>(0,u.jsx)(o,{...t,id:`checkbox-button-${t.value}`,name:`button-states`,onChange:e},t.value))})}),h=[`DefaultStory`,`States`],p.input.parameters={...p.input.parameters,docs:{...p.input.parameters?.docs,source:{originalSource:`meta.story({
  name: "Default"
})`,...p.input.parameters?.docs?.source}}},m.input.parameters={...m.input.parameters,docs:{...m.input.parameters?.docs,source:{originalSource:`meta.story({
  name: "States",
  render: ({
    onChange
  }) => <div style={{
    display: "flex",
    flexDirection: "column",
    gap: "1rem",
    alignItems: "flex-start"
  }}>
      {checkboxStates.map(option => <CheckboxButton key={option.value} {...option} id={\`checkbox-button-\${option.value}\`} name="button-states" onChange={onChange} />)}
    </div>
})`,...m.input.parameters?.docs?.source}}}})))()}export{g as i,p as n,m as r,l as t};