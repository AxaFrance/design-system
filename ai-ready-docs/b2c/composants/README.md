# Fiches des composants

Une fiche par composant de Canopée, pour qu'un humain comme une IA sache s'en servir sans autre explication. Chaque fiche a deux parties : un JSON généré depuis Figma, pour l'aspect graphique, les propriétés et les états, et un Markdown écrit à la main, pour l'usage et le fonctionnel. Le Markdown fait foi.

Le Markdown suit la [trame de la fiche d'un composant](trame-fiche-composant.md). Le JSON suit le [format du JSON d'un composant](format-json-composant.md).

## Règles communes à toutes les fiches

- Quand aucun composant ne convient à un besoin, l'IA le signale au lieu d'en inventer un.
- Quand une fiche renvoie vers un composant ou un template qui n'a pas encore de fiche, l'IA le signale au lieu de deviner son usage.
- Quand une fiche ne répond pas, l'IA le signale au lieu de deviner. La consigne est écrite à la fin de chaque fiche, parce qu'une IA peut n'en lire qu'une.
- Les propriétés et leurs valeurs portent les noms de la nomenclature. Les noms du code n'apparaissent que dans les rubriques Code, Noms à ne pas employer, Décisions et Points ouverts de chaque fiche, et dans la colonne Nom dans le code du tableau des fiches.
- Un sous-composant qui ne sert qu'à un seul composant n'a pas de Markdown à lui. Son JSON est rangé dans le dossier de ce composant, et le Markdown de ce composant porte ses règles. Exemple : _SelectList, dans le dossier de Select. Un sous-composant partagé par plusieurs composants a sa propre fiche, pour que ses règles ne soient écrites qu'une fois. Exemple : _LeadingIcon, partagé par le Heading, le ContentItem et le ClickItem.

## Les fiches

La colonne Nom dans le code donne le composant que le code exporte aujourd'hui. Le code prendra le nom Figma, sans le tiret bas d'un sous-composant. Un renommage met à jour la fiche et cette colonne.

| Composant | Nom dans le code | Markdown | JSON | Changelog |
|---|---|---|---|---|
| Button | `Button`, `ClickIcon` | [button.md](button/button.md) | [button.json](button/button.json) | [button-changelog.md](button/button-changelog.md) |
| Link | `Link` | [link.md](link/link.md) | [link.json](link/link.json) | [link-changelog.md](link/link-changelog.md) |
| ClickItem | `ClickItem` | [clickitem.md](clickitem/clickitem.md) | [clickitem.json](clickitem/clickitem.json) | [clickitem-changelog.md](clickitem/clickitem-changelog.md) |
| Divider | `Divider` | [divider.md](divider/divider.md) | [divider.json](divider/divider.json) | [divider-changelog.md](divider/divider-changelog.md) |
| _Spinner | `Spinner` | [_spinner.md](_spinner/_spinner.md) | [_spinner.json](_spinner/_spinner.json) | [_spinner-changelog.md](_spinner/_spinner-changelog.md) |
| Avatar | `BasePicture` | [avatar.md](avatar/avatar.md) | [avatar.json](avatar/avatar.json) | [avatar-changelog.md](avatar/avatar-changelog.md) |
| ProgressBar | `ProgressBar` | [progressbar.md](progressbar/progressbar.md) | [progressbar.json](progressbar/progressbar.json) | [progressbar-changelog.md](progressbar/progressbar-changelog.md) |
| Tag | `Tag` | [tag.md](tag/tag.md) | [tag.json](tag/tag.json) | [tag-changelog.md](tag/tag-changelog.md) |
| Heading | `Heading` | [heading.md](heading/heading.md) | [heading.json](heading/heading.json) | [heading-changelog.md](heading/heading-changelog.md) |
| FormLabel | `ItemLabel` | [formlabel.md](formlabel/formlabel.md) | [formlabel.json](formlabel/formlabel.json) | [formlabel-changelog.md](formlabel/formlabel-changelog.md) |
| HelperText | `ItemMessage` | [helpertext.md](helpertext/helpertext.md) | [helpertext.json](helpertext/helpertext.json) | [helpertext-changelog.md](helpertext/helpertext-changelog.md) |
| Stepper | `Stepper` | [stepper.md](stepper/stepper.md) | [stepper.json](stepper/stepper.json) | [stepper-changelog.md](stepper/stepper-changelog.md) |
| Switch | `Toggle` | [switch.md](switch/switch.md) | [switch.json](switch/switch.json) | [switch-changelog.md](switch/switch-changelog.md) |
| TextInput | `InputText` | [textinput.md](textinput/textinput.md) | [textinput.json](textinput/textinput.json) | [textinput-changelog.md](textinput/textinput-changelog.md) |
| Radio | `RadioText` | [radio.md](radio/radio.md) | [radio.json](radio/radio.json) | [radio-changelog.md](radio/radio-changelog.md) |
| TextArea | `TextArea` | [textarea.md](textarea/textarea.md) | [textarea.json](textarea/textarea.json) | [textarea-changelog.md](textarea/textarea-changelog.md) |
| PhoneInput | `InputPhone` | [phoneinput.md](phoneinput/phoneinput.md) | [phoneinput.json](phoneinput/phoneinput.json) | [phoneinput-changelog.md](phoneinput/phoneinput-changelog.md) |
| DateInput | `InputDate` | [dateinput.md](dateinput/dateinput.md) | [dateinput.json](dateinput/dateinput.json) | [dateinput-changelog.md](dateinput/dateinput-changelog.md) |
| Checkbox | `CheckboxText` | [checkbox.md](checkbox/checkbox.md) | [checkbox.json](checkbox/checkbox.json) | [checkbox-changelog.md](checkbox/checkbox-changelog.md) |
| Select | `Dropdown`, `DropdownMultiSelect` | [select.md](select/select.md) | [select.json](select/select.json) | [select-changelog.md](select/select-changelog.md) |
| FileInput | `InputFile` | [fileinput.md](fileinput/fileinput.md) | [fileinput.json](fileinput/fileinput.json) | [fileinput-changelog.md](fileinput/fileinput-changelog.md) |
| FileItem | `ItemFile` | [fileitem.md](fileitem/fileitem.md) | [fileitem.json](fileitem/fileitem.json) | [fileitem-changelog.md](fileitem/fileitem-changelog.md) |
| Tabs | `TabBar` | [tabs.md](tabs/tabs.md) | [tabs.json](tabs/tabs.json) | [tabs-changelog.md](tabs/tabs-changelog.md) |
| Pagination | `Pagination` | [pagination.md](pagination/pagination.md) | [pagination.json](pagination/pagination.json) | [pagination-changelog.md](pagination/pagination-changelog.md) |
| Skeleton | `Skeleton` | [skeleton.md](skeleton/skeleton.md) | [skeleton.json](skeleton/skeleton.json) | [skeleton-changelog.md](skeleton/skeleton-changelog.md) |
| Alert | `Message`, `MultiMessage` | [alert.md](alert/alert.md) | [alert.json](alert/alert.json) | [alert-changelog.md](alert/alert-changelog.md) |
| Banner | `MessageBar` | [banner.md](banner/banner.md) | [banner.json](banner/banner.json) | [banner-changelog.md](banner/banner-changelog.md) |
| Dialog | `Modal` | [dialog.md](dialog/dialog.md) | [dialog.json](dialog/dialog.json) | [dialog-changelog.md](dialog/dialog-changelog.md) |
| Table | `Table` | [table.md](table/table.md) | [table.json](table/table.json) | [table-changelog.md](table/table-changelog.md) |
| TableMobileCard | `TableMobileCard` | [tablemobilecard.md](tablemobilecard/tablemobilecard.md) | [tablemobilecard.json](tablemobilecard/tablemobilecard.json) | [tablemobilecard-changelog.md](tablemobilecard/tablemobilecard-changelog.md) |
| DropdownMenu | `MenuBurger` | [dropdownmenu.md](dropdownmenu/dropdownmenu.md) | [dropdownmenu.json](dropdownmenu/dropdownmenu.json) | [dropdownmenu-changelog.md](dropdownmenu/dropdownmenu-changelog.md) |
| _MenuItem | `ClickItem` | [_menuitem.md](_menuitem/_menuitem.md) | [_menuitem.json](_menuitem/_menuitem.json) | [_menuitem-changelog.md](_menuitem/_menuitem-changelog.md) |
| Accordion | `AccordionContextual` | [accordion.md](accordion/accordion.md) | [accordion.json](accordion/accordion.json) | [accordion-changelog.md](accordion/accordion-changelog.md) |
| ContentItem | `ContentItemMono`, `ContentItemDuoAction` | [contentitem.md](contentitem/contentitem.md) | [contentitem.json](contentitem/contentitem.json) | [contentitem-changelog.md](contentitem/contentitem-changelog.md) |
| ContentItemDuo | `ContentItemDuo` | [contentitemduo.md](contentitemduo/contentitemduo.md) | [contentitemduo.json](contentitemduo/contentitemduo.json) | [contentitemduo-changelog.md](contentitemduo/contentitemduo-changelog.md) |
| _LeadingIcon | Aucun | [_leadingicon.md](_leadingicon/_leadingicon.md) | [_leadingicon.json](_leadingicon/_leadingicon.json) | [_leadingicon-changelog.md](_leadingicon/_leadingicon-changelog.md) |
