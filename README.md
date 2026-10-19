# EPUB Vertical-to-Horizontal Converter

**English** · [简体中文](README.zh-CN.md) · [日本語](README.ja.md)

A small tool that converts EPUB e-books from vertical text (tategaki) to horizontal text (yokogaki), so books typeset for vertical reading can be read left to right in any reader.

## What it does

- Switches the book's text from vertical to horizontal layout
- Changes the page-turn direction from right-to-left to left-to-right
- Converts every EPUB in the `input` folder at once and saves the results to `output` with a `_horizontal.epub` suffix

## Notes

- Margins and spacing designed for vertical text may look a little off after conversion
- Two-page spread images may appear in a different order in two-page view
