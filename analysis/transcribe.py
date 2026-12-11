import json
from faster_whisper import WhisperModel
m = WhisperModel("large-v3", device="cpu", compute_type="int8")
out = {}
for lang in ["bn"]:
    segs, info = m.transcribe("analysis/audio16k.wav", language=lang, word_timestamps=True, vad_filter=True,
        vad_parameters=dict(min_silence_duration_ms=250, speech_pad_ms=100), beam_size=5, condition_on_previous_text=False)
    res=[]
    for s in segs:
        res.append({"start":round(s.start,2),"end":round(s.end,2),"text":s.text.strip(),
          "words":[{"w":w.word,"s":round(w.start,2),"e":round(w.end,2)} for w in (s.words or [])]})
    out[lang]=res
segs, info = m.transcribe("analysis/audio16k.wav", task="translate", language="bn", word_timestamps=False, vad_filter=True, beam_size=5, condition_on_previous_text=False)
out["en_translate"]=[{"start":round(s.start,2),"end":round(s.end,2),"text":s.text.strip()} for s in segs]
json.dump(out, open("analysis/transcript_large.json","w"), ensure_ascii=False, indent=1)
