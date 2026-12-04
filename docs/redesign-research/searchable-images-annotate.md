# Searchable Images: annotate story (paste into the admin editor)

Paste this where the story should appear in the Searchable Images case study
(Admin, Projects, Searchable Images, Edit, Long description). Three blocks in
a row become one scroll story on desktop and numbered figures on phones. In
the editor's Preview you can click an image to add another note at that spot.
The coordinates below are already aimed at the right parts of each screen.

```annotate
image: https://pmerpfdlvkhayhritnhy.supabase.co/storage/v1/object/public/markdown-images/markdown-images/02443b02-a7b3-4484-9ffe-fbbda1ae6322.png
title: Find one photo without tagging any of them.
text: Upload hundreds of images, then search by what is in them. Nobody types a label.
34,53 | Search runs on generated metadata: "animal" finds the cat and the dog.
```

```annotate
image: https://pmerpfdlvkhayhritnhy.supabase.co/storage/v1/object/public/markdown-images/markdown-images/46d6403f-1f15-4dc6-a059-466a5ee252c2.png
title: The model reads it once. Postgres does the rest.
text: Analysis happens on upload, so search is plain database work.
82,22 | Gemini 2.5 Flash analyses each upload server-side and returns structured JSON.
82,40 | Tags, objects, scenes and colours are stored as Postgres arrays, not junction tables.
82,66 | A GIN index on every array keeps lookups fast across all four fields.
```

```annotate
image: https://pmerpfdlvkhayhritnhy.supabase.co/storage/v1/object/public/markdown-images/markdown-images/6f1a2ec8-3538-4bb9-91f0-e477845ba441.png
title: Failures never cost an upload.
text: If analysis fails, the image is still saved, just without metadata.
94,6 | Every user only ever sees their own library (Row Level Security).
```
