import{n as e,r as t}from"./rolldown-runtime-Dxh6kD9_.js";import{N as n,n as r,r as i}from"./iframe-CWALYMYB.js";import{S as a,t as o}from"./distributeur-experimental-HOwwY6lC.js";var s=t({DefaultStory:()=>u,States:()=>d,__namedExportsOrder:()=>f,default:()=>l}),c,l,u,d,f;function p(){return(p=e((()=>{o(),r(),c=n(),l=i.meta({title:`Experimental/Form/Radio/RadioItem`,component:a,argTypes:{"aria-invalid":{control:`boolean`,name:`aria-invalid`}}}),u=l.story({name:`Default`,render:e=>(0,c.jsx)(a,{...e}),args:{id:`radio1`,name:`example`,value:`option1`}}),d=l.story({name:`States`,render:()=>(0,c.jsxs)(`div`,{style:{display:`flex`,flexDirection:`column`,gap:`1rem`},children:[(0,c.jsx)(a,{id:`radio1`,name:`example`,value:`option1`}),(0,c.jsx)(a,{id:`radio2`,name:`example`,value:`option2`,checked:!0}),(0,c.jsx)(a,{id:`radio3`,name:`example`,value:`option3`,disabled:!0}),(0,c.jsx)(a,{id:`radio4`,name:`example`,value:`option4`,"aria-invalid":!0})]})}),f=[`DefaultStory`,`States`],u.input.parameters={...u.input.parameters,docs:{...u.input.parameters?.docs,source:{originalSource:`meta.story({
  name: "Default",
  render: args => <RadioItem {...args} />,
  args: {
    id: "radio1",
    name: "example",
    value: "option1"
  }
})`,...u.input.parameters?.docs?.source}}},d.input.parameters={...d.input.parameters,docs:{...d.input.parameters?.docs,source:{originalSource:`meta.story({
  name: "States",
  render: () => <div style={{
    display: "flex",
    flexDirection: "column",
    gap: "1rem"
  }}>
      <RadioItem id="radio1" name="example" value="option1" />
      <RadioItem id="radio2" name="example" value="option2" checked />
      <RadioItem id="radio3" name="example" value="option3" disabled />
      <RadioItem id="radio4" name="example" value="option4" aria-invalid />
    </div>
})`,...d.input.parameters?.docs?.source}}}})))()}export{p as i,s as n,d as r,u as t};