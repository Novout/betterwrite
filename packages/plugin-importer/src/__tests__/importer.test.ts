import { describe, expect, it } from 'vitest'
import { Document, HeadingLevel, Packer, Paragraph, TextRun } from 'docx'
import { DocxToJson } from '../docx'
import { splitChapters, txtToEntities } from '../chapters'

const toDataURL = async (doc: Document) => {
  const buffer = await Packer.toBuffer(doc)

  return `data:application/vnd.openxmlformats-officedocument.wordprocessingml.document;base64,${Buffer.from(buffer).toString('base64')}`
}

describe('TXT importer', () => {
  it('uses the first line as title and keeps empty lines as breaks', () => {
    expect(
      txtToEntities('﻿\r\nTitle\r\nOne\r\n\r\nTwo <3 & more\r\n\r\n'),
    ).toEqual([
      { type: 'heading-one', raw: 'Title' },
      { type: 'paragraph', raw: 'One' },
      { type: 'line-break', raw: '' },
      { type: 'paragraph', raw: 'Two &lt;3 &amp; more' },
    ])
  })
})

describe('chapters', () => {
  it('opens a chapter on each heading-one', () => {
    const chapters = splitChapters(
      [
        { type: 'paragraph', raw: 'intro' },
        { type: 'heading-one', raw: 'A' },
        { type: 'paragraph', raw: 'a' },
        { type: 'heading-one', raw: 'B' },
      ],
      'Book',
    )

    expect(chapters.map((c) => c.map((e) => e.raw))).toEqual([
      ['Book', 'intro'],
      ['A', 'a'],
      ['B'],
    ])
  })

  it('creates one chapter for an empty file', () => {
    expect(splitChapters([], 'Empty')).toEqual([
      [{ type: 'heading-one', raw: 'Empty' }],
    ])
  })
})

describe('DOCX importer', () => {
  it('reads headings, every run of a paragraph and its formatting', async () => {
    const data = await toDataURL(
      new Document({
        sections: [
          {
            children: [
              new Paragraph({
                text: 'Chapter 1',
                heading: HeadingLevel.HEADING_1,
              }),
              new Paragraph({
                children: [
                  new TextRun('Plain '),
                  new TextRun({ text: 'bold', bold: true }),
                  new TextRun(' and '),
                  new TextRun({ text: 'italic', italics: true }),
                ],
              }),
              new Paragraph(''),
              new Paragraph({ text: 'Part', heading: HeadingLevel.HEADING_3 }),
              new Paragraph({ text: 'Quote', style: 'Quote' }),
              new Paragraph({
                text: 'Chapter 2',
                heading: HeadingLevel.HEADING_1,
              }),
            ],
          },
        ],
      }),
    )

    const { entities } = await DocxToJson(data)

    expect(entities).toEqual([
      { type: 'heading-one', raw: 'Chapter 1' },
      { type: 'paragraph', raw: 'Plain <b>bold</b> and <i>italic</i>' },
      { type: 'heading-two', raw: 'Part' },
      { type: 'paragraph', raw: 'Quote' },
      { type: 'heading-one', raw: 'Chapter 2' },
    ])
  })
})
