import {defineConfig} from 'sanity'
import {deskTool} from 'sanity/desk'
import {visionTool} from '@sanity/vision'
import {schemaTypes} from './schemas'

export default defineConfig({
  name: 'default',
  title: 'DGN Studio',
  projectId: '2tntl8pm',
  dataset: 'production',
  plugins: [
    deskTool({
      structure: (S) =>
        S.list()
          .title('Content')
          .items([
            S.listItem()
              .title('Studio Info')
              .id('studioInfo')
              .child(
                S.document()
                  .schemaType('studioInfo')
                  .documentId('studioInfo')
                  .title('Studio Info')
              ),
            S.listItem()
              .title('Projects')
              .child(S.documentTypeList('project').title('Projects')),
          ])
    }),
    visionTool()
  ],
  schema: {
    types: schemaTypes,
  },
})