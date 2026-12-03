import{n as e,r as t}from"./rolldown-runtime-sJBDdmOt.js";import{t as n}from"./jsx-runtime-MKhVqBIO.js";import{n as r,r as i}from"./iframe-Bv9e5KIe.js";import{t as a}from"./distributeur-DHLXZcdL.js";import{c as o}from"./CardButton-BEELubI2.js";import{c as s,t as c}from"./distributeur-experimental-BP6HlH-q.js";import{n as l,t as u}from"./_checkboxOptions-DrIZqO5D.js";import{n as d,t as f}from"./home-Dmf42bAD.js";var p=t({DefaultStory:()=>_,States:()=>x,VerticalStory:()=>b,WithActionStory:()=>y,WithIconStory:()=>v,__namedExportsOrder:()=>S,default:()=>g}),m,h,g,_,v,y,b,x,S;function C(){return(C=e((()=>{a(),c(),d(),r(),l(),m=n(),{fn:h}=__STORYBOOK_MODULE_TEST__,g=i.meta({title:`Experimental/Form/Checkbox/CheckboxCard`,component:s,argTypes:{"aria-invalid":{control:`boolean`,name:`aria-invalid`},orientation:{control:`inline-radio`,options:[`horizontal`,`vertical`]}},args:{name:`example`,value:`option1`,label:`Option 1`,onChange:h()}}),_=g.story({name:`Default`}),v=g.story({name:`With Icon`,args:{icon:(0,m.jsx)(o,{src:f,className:`af-basecard__icon`})}}),y=g.story({name:`With Action`,args:{action:`Additional information about this option`}}),b=g.story({name:`Vertical`,args:{orientation:`vertical`,icon:(0,m.jsx)(o,{src:f,className:`af-basecard__icon`}),action:`Additional information about this option`}}),x=g.story({name:`States`,render:({onChange:e,orientation:t})=>(0,m.jsx)(`div`,{style:{display:`flex`,flexDirection:`column`,gap:`1rem`,alignItems:`flex-start`},children:u.map(n=>(0,m.jsx)(s,{...n,id:`checkbox-card-${n.value}`,name:`card-states`,icon:(0,m.jsx)(o,{src:f,className:`af-basecard__icon`}),orientation:t,onChange:e},n.value))})}),S=[`DefaultStory`,`WithIconStory`,`WithActionStory`,`VerticalStory`,`States`],_.input.parameters={..._.input.parameters,docs:{..._.input.parameters?.docs,source:{originalSource:`meta.story({
  name: "Default"
})`,..._.input.parameters?.docs?.source}}},v.input.parameters={...v.input.parameters,docs:{...v.input.parameters?.docs,source:{originalSource:`meta.story({
  name: "With Icon",
  args: {
    icon: <Svg src={home} className="af-basecard__icon" />
  }
})`,...v.input.parameters?.docs?.source}}},y.input.parameters={...y.input.parameters,docs:{...y.input.parameters?.docs,source:{originalSource:`meta.story({
  name: "With Action",
  args: {
    action: "Additional information about this option"
  }
})`,...y.input.parameters?.docs?.source}}},b.input.parameters={...b.input.parameters,docs:{...b.input.parameters?.docs,source:{originalSource:`meta.story({
  name: "Vertical",
  args: {
    orientation: "vertical",
    icon: <Svg src={home} className="af-basecard__icon" />,
    action: "Additional information about this option"
  }
})`,...b.input.parameters?.docs?.source}}},x.input.parameters={...x.input.parameters,docs:{...x.input.parameters?.docs,source:{originalSource:`meta.story({
  name: "States",
  render: ({
    onChange,
    orientation
  }) => <div style={{
    display: "flex",
    flexDirection: "column",
    gap: "1rem",
    alignItems: "flex-start"
  }}>
      {checkboxStates.map(option => <CheckboxCard key={option.value} {...option} id={\`checkbox-card-\${option.value}\`} name="card-states" icon={<Svg src={home} className="af-basecard__icon" />} orientation={orientation} onChange={onChange} />)}
    </div>
})`,...x.input.parameters?.docs?.source}}}})))()}export{y as a,b as i,_ as n,v as o,x as r,C as s,p as t};