# Heart’s Archive — course

Class for readers and publishers.  
Not financial advice. Pages is a **Gallery peek** — wallets publish from the local Press / Studio ZIP.

**Mascot:** product has a face (board mascot on).

| Artifact | What |
|----------|------|
| [hearts-archive.pptx](./hearts-archive.pptx) | Slideshow (also opens in Google Slides) |
| [SPEECH.md](./SPEECH.md) | Spoken walkthrough — advance on each slide |
| [TEACH-OTHERS.md](./TEACH-OTHERS.md) | How to teach this class |
| [GOOGLE-SLIDES.md](./GOOGLE-SLIDES.md) | Import the deck into Google Slides |
| [../README.md](../README.md) | Product · Press ZIP · Gallery peek |
| [../RUN.txt](../RUN.txt) | Local run sheet |
| [../SECURITY.md](../SECURITY.md) | Money-path notes |

## Class length

~15–25 minutes + optional Press lab on the learner’s PC.

## Outcomes

Learner can:

1. Name Gallery vs Press vs Studio vs Desk.  
2. Say why Pages cannot publish or spend.  
3. Separate like · tip · A1 bid.  
4. Open Press ZIP (`START.cmd` / `START.sh`) when they want to write.  
5. Check tip / bid recipient on device before sending.

## Session plan

| # | Block | Material |
|---|--------|----------|
| 1 | Thesis · courage pays for the lead | Slides 1–2 · [SPEECH](./SPEECH.md) |
| 2 | Four doors · only two publish | Slide 3 |
| 3 | Like ≠ tip ≠ A1 | Slide 4 |
| 4 | Close gallery to publish · tip check | Slide 5 · live peek if useful |
| 5 | Lab (optional) | Press ZIP on their box |

## Rebuild the PPTX (maintainers)

```bash
cd presentations
python -c "from build_ecosystem_decks import hearts; hearts()"
python cues_from_speeches.py
```

Copy `presentations/hearts-archive.pptx` and `presentations/speeches/hearts-archive.md` into this `teach/` folder.
