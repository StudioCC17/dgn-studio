export default {
  name: 'studioInfo',
  title: 'Studio',
  type: 'document',
  __experimental_singleton: true,
  fields: [
    {
      name: 'aboutUs',
      title: 'About Us',
      type: 'array',
      of: [
        {
          type: 'block',
          styles: [
            {title: 'Normal', value: 'normal'},
          ],
          lists: [],
          marks: {
            decorators: [
              {title: 'Strong', value: 'strong'},
              {title: 'Emphasis', value: 'em'}
            ],
            annotations: []
          }
        }
      ],
      validation: Rule => Rule.required()
    },
    {
      name: 'address',
      title: 'Address', 
      type: 'text',
      rows: 6,
      validation: Rule => Rule.required()
    },
    {
      name: 'email',
      title: 'Email',
      type: 'string',
      validation: Rule => Rule.required().email()
    },
    {
      name: 'phone',
      title: 'Phone',
      type: 'string',
      validation: Rule => Rule.required()
    },
    {
      name: 'instagram',
      title: 'Instagram Handle',
      type: 'string'
    },
    {
      name: 'awards',
      title: 'Awards / Press',
      type: 'array',
      of: [{
        type: 'object',
        fields: [
          {
            name: 'year',
            title: 'Year',
            type: 'string',
            validation: Rule => Rule.required()
          },
          {
            name: 'title',
            title: 'Award / Publication Title',
            type: 'string',
            validation: Rule => Rule.required()
          }
        ],
        preview: {
          select: {
            title: 'title',
            year: 'year'
          },
          prepare(selection) {
            const {title, year} = selection
            return {
              title: `${year} - ${title}`
            }
          }
        }
      }]
    },
    {
      name: 'image',
      title: 'Studio Image',
      type: 'image',
      options: {
        hotspot: true
      },
      validation: Rule => Rule.required()
    }
  ],
  preview: {
    select: {
      aboutUs: 'aboutUs',
      media: 'image'
    },
    prepare() {
      return {
        title: 'Studio Information',
        subtitle: 'About page content'
      }
    }
  }
}