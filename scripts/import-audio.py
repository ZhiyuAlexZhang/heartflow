#!/usr/bin/env python3
"""Import Xing's WAV masters into public/audio/<theme>/<id>.m4a.

Each file is loudness-matched (two-pass EBU R128, linear gain, -16 LUFS, -1.5 dBTP) so switching cues
in class never jumps in volume, then encoded as 128 kbps AAC (about a tenth of the WAV size).
Files already converted and newer than their source are skipped.

Run from the app folder:  python3 scripts/import-audio.py ["../HeartFlow Music and Movement"] [theme ...]
"""
import json, os, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor

ROOT = sys.argv[1] if len(sys.argv) > 1 else "../HeartFlow Music and Movement"
OUT = "public/audio"
L2 = "Level 2 Dalcroze II 课堂材料"
L3 = "Level 3 RS I 课堂材料"
AS = f"{L2}/L2 秋天的故事 音乐"
H3 = f"{L2}/L2 三拍子的万圣节 音乐"
MH = f"{L3}/L3 万圣节魔法屋 音乐"
CA = f"{L3}/L3 五彩秋天 音乐"
MA = " 中秋节主题 （L2-3）/Level 2 中秋节上课音乐小片段"
MAX = " 中秋节主题 （L2-3）"
ASX = f"{L2}/秋天的故事补充内容"
H3X = f"{L2}/三拍子的万圣节补充内容"
MHX = f"{L3}/万圣节魔法屋补充内容"
TF = f"{L2}/L2 感恩节农场/L2 感恩节农场  音乐"
TFS = f"{TF}/L2 感恩节农场 音乐小片段"
LA = f"{L2}/L3 秋末的舞曲/L3 秋末的舞曲 音乐"

FILES = {
    "autumn-story": {
        "leaf-phrase": f"{AS}/指着秋叶短短长乐句.wav",
        "leaf-spin": f"{AS}/秋天的故事 树叶旋转.wav",
        "leaf-fall": f"{AS}/秋天的故事 树叶落下来.wav",
        "leaf-shiver": f"{AS}/秋天的故事 树叶颤抖.wav",
        "leaf-shiver-solla": f"{AS}/落叶颤抖片段（sol-la）.wav",
        "leaf-fly-1": f"{AS}/落叶飞舞片段（金幸）.wav",
        "leaf-fly-2": f"{AS}/落叶飞舞片段2（金幸）.wav",
        "leaf-dance-full": f"{AS}/落叶颤抖跳舞整段 纯音乐（金幸）.wav",
        "leaf-dance-guided": f"{AS}/落叶颤抖跳舞（金幸即兴，带语音引导）.wav",
        "squirrel-jump": f"{AS}/秋天的故事 小松鼠跳.wav",
        "squirrel-tail": f"{AS}/秋天的故事 小松鼠摇尾巴.wav",
        "squirrel-phrase": f"{AS}/秋天的故事 小松鼠跳到这又跳到那里.wav",
        "bear-walk": f"{AS}/秋天的故事 熊走路.wav",
        "bear-phrase": f"{AS}/秋天的故事 熊走到这又到那里.wav",
        "bear-honey": f"{AS}/秋天的故事 熊舔蜂蜜.wav",
        "bear-roar": f"{AS}/秋天的故事 熊.吼叫wav.wav",
        "song-vocal": f"{AS}/秋天的故事人声版.wav",
        "song-backing": f"{AS}/秋天的故事歌曲伴奏.wav",
        "full-guided": f"{AS}/秋天的故事 活动部分完整版.wav",
        "assessment": f"{AS}/秋天的故事 三个活动听辨.wav",
        "squirrel-dig": f"{ASX}/小松鼠 扒土.wav",
        "squirrel-cover": f"{ASX}/小松鼠 盖土.wav",
        "leaf-fall-strings": f"{ASX}/秋天的故事 树叶落下来（弦乐）.wav",
    },
    "halloween-3": {
        "ghost-song": f"{H3}/三拍子的万圣节  幽灵歌声音乐.wav",
        "ghost-spin": f"{H3}/三拍子的万圣节  幽灵转音乐.wav",
        "ghost-float": f"{H3}/三拍子的万圣节  幽灵飘.wav",
        "ghost-activity": f"{H3}/三拍子的万圣节  幽灵音乐活动部分.wav",
        "skeleton-shake": f"{H3}/三拍子的万圣节  骷髅抖一抖音乐.wav",
        "skeleton-bones": f"{H3}/三拍子的万圣节  骷髅摇骨头音乐.wav",
        "skeleton-activity": f"{H3}/三拍子的万圣节  骷髅音乐活动部分.wav",
        "skeleton-waltz": f"{H3}/三拍子的万圣节  骷髅圆舞曲音乐.wav",
        "zombie-song": f"{H3}/三拍子的万圣节  僵尸歌声音乐.wav",
        "zombie-low": f"{H3}/三拍子的万圣节  僵尸低音走音乐.wav",
        "zombie-high": f"{H3}/三拍子的万圣节  僵尸高音摇头晃脑音乐.wav",
        "song-vocal": f"{H3}/三拍子万圣节主题歌部分（人声+音乐）.wav",
        "full-backing": f"{H3}/三拍子的万圣节  最终完整版伴奏.wav",
        "full-vocal": f"{H3}/三拍子的万圣节  歌曲完整版本 加t.wav",
        "assessment": f"{H3}/三拍子的万圣节怪物听辨.wav",
        "skeleton-song": f"{H3X}/三拍子的万圣节 骷髅歌声.wav",
    },
    "magic-house": {
        "witch-stir": f"{MH}/万圣节魔法屋 巫婆搅魔法锅纯音乐.wav",
        "witch-spell": f"{MH}/万圣节魔法屋 巫婆施魔法纯音乐.wav",
        "witch-fly": f"{MH}/万圣节魔法屋 巫婆飞纯音乐.wav",
        "witch-answer": f"{MH}/巫婆人声回答.wav",
        "pumpkin-sway": f"{MH}/万圣节魔法屋 南瓜摇晃身体音乐.wav",
        "pumpkin-glow": f"{MH}/万圣节魔法屋 南瓜变成南瓜灯音乐.wav",
        "pumpkin-grow": f"{MH}/万圣节魔法屋 南瓜变大变小音乐.wav",
        "pumpkin-answer": f"{MH}/南瓜人声回答.wav",
        "bat-song": f"{MH}/万圣节魔法屋 蝙蝠歌加音乐.wav",
        "bat-lower": f"{MH}/万圣节魔法屋 蝙蝠越飞越低.wav",
        "bat-higher": f"{MH}/万圣节魔法屋 蝙蝠越飞越高.wav",
        "bat-flap": f"{MH}/万圣节魔法屋 蝙蝠扑腾.wav",
        "bat-hang": f"{MH}/万圣节魔法屋 蝙蝠倒挂在屋顶睡觉.wav",
        "bat-answer": f"{MH}/蝙蝠人声回答.wav",
        "skeleton-song": f"{MH}/万圣节魔法屋 骷髅歌人声加音乐.wav",
        "skeleton-clack": f"{MH}/万圣节魔法屋 骷髅咯噔咯噔.wav",
        "skeleton-answer": f"{MH}/骷髅人声回答.wav",
        "code": f"{MH}/万圣节魔法屋 说出节奏密码来.wav",
        "backing": f"{MH}/万圣节魔法屋 全部伴奏1.wav",
        "assessment": f"{MH}/万圣节魔法屋 四个活动的听辩.wav",
        "witch-song": f"{MHX}/万圣节魔法屋 巫婆人声加音乐.wav",
        "pumpkin-song": f"{MHX}/万圣节魔法屋 南瓜歌人声加音乐.wav",
        "pumpkin-walk": f"{MHX}/万圣节魔法屋 南瓜走路音乐.wav",
        "finale": f"{MH}/万圣节魔法屋 尾声歌曲 人声加音乐.wav",
        "full": f"{MH}/万圣节魔法屋  最终最终1111.wav",
    },
    "colorful-autumn": {
        "song-vocal": f"{CA}/五彩秋天歌曲金幸唱.wav",
        "song-backing": f"{CA}/五彩秋天歌曲伴奏.wav",
        "stretch": f"{CA}/五彩秋天 伸懒腰.wav",
        "pick-throw": f"{CA}/五彩秋天 捡抛树叶.wav",
        "step": f"{CA}/五彩秋天 踩叶子.wav",
        "run": f"{CA}/五彩秋天 追逐打闹.wav",
        "phrase": f"{CA}/秋叶画乐句部分（带唱）.wav",
        "sun": f"{CA}/太阳照（金幸钢琴）.wav",
        "wind": f"{CA}/风吹二分音符（金幸钢琴）.wav",
        "anapest": f"{CA}/叶子Anapest飘飘转（金幸钢琴）.wav",
        "anapest-fast": f"{CA}/叶子快Anapest抖抖飘（金幸钢琴）.wav",
        "leaf-spin": f"{CA}/五彩秋天 叶子团团转.wav",
        "where": f"{CA}/五彩秋天 叶子往哪里飘.wav",
        "up-4": f"{CA}/L3 四片叶子往上.wav",
        "down-4": f"{CA}/L3 四片叶子往下.wav",
        "up-8": f"{CA}/L3 八片叶子往上.wav",
        "down-8": f"{CA}/L3 八片叶子往下.wav",
        "movement-full": f"{CA}/五彩秋天  儿童律动部分整段.wav",
        "movement-reorder": f"{CA}/五彩秋天  儿童律动纯音乐换顺序.wav",
        "activity-full": f"{CA}/五彩秋天 活动部分纯音乐.wav",
        "nature-guided": f"{CA}/大自然新节奏 p.21-22 带人声引导（金幸钢琴）.wav",
        "nature-anapest": f"{CA}/26年大自然新节奏带Anapest音乐活动纯音乐（金幸钢琴）.wav",
        "nature-challenge": f"{CA}/大自然新节奏带Anapest进阶版音乐听辨（金幸钢琴）.wav",
        "where-assessment": f"{CA}/L3 叶子往哪里飘听辨.wav",
    },
    "midautumn": {
        "change-narrated": f"{MA}/嫦娥音乐活动带旁白.wav",
        "yutu-full": f"{MA}/中秋节 玉兔完整版.wav",
        "narr-piao": f"{MAX}/旁白/飘1.wav",
        "narr-piao-layer1": f"{MAX}/旁白/第一层飘.wav",
        "narr-zou": f"{MAX}/旁白/走2.wav",
        "narr-tiaowu": f"{MAX}/旁白/跳舞2.wav",
        "narr-all": f"{MAX}/旁白/飘走跳舞.wav",
        "assessment-l3": f"{MAX}/中秋节主题补充内容/月宫新节奏（长短短）听辨.wav",
    },
    "thanksgiving-farm": {
        "emma-run": f"{TFS}/农场主女儿 小跑.wav",
        "wind-3": f"{TFS}/秋风 吹风呀（3拍）.wav",
        "melody-12321": f"{TFS}/旋律音型12321.wav",
        "melody-54321": f"{TFS}/旋律音型54321.wav",
        "melody-56565": f"{TFS}/旋律音型56565.wav",
        "leaf-song-backing": f"{TFS}/感恩节农场秋叶歌曲伴奏.wav",
        "farmer-work-3": f"{TFS}/L2 感恩节的农场 农民农活3拍.wav",
        "turkey-walk": f"{TFS}/L2 感恩节的农场 火鸡走路.wav",
        "turkey-run": f"{TFS}/L2 感恩节的农场 火鸡小跑.wav",
        "intro-backing": f"{TFS}/农民火鸡引入歌曲伴奏.wav",
        "part2-full": f"{TF}/L2 感恩节农场音乐活动部分/感恩节农场第二部分：农民歌曲活动+火鸡活动.wav",
    },
    "late-autumn-dance": {
        "wind": f"{LA}/秋末的舞蹈. 基本风.wav",
        "dog": f"{LA}/秋末的舞蹈. 基本狗.wav",
        "bird": f"{LA}/秋末的舞蹈. 基本鸟.wav",
        "rain": f"{LA}/秋末的舞蹈. 基本雨1.wav",
        "dog-sniff": f"{LA}/秋末的舞蹈 小狗闻一闻.wav",
        "dog-look": f"{LA}/秋末的舞蹈 看一看小狗.wav",
        "waltz": f"{LA}/秋末的舞蹈 小狗小鸟圆舞曲.wav",
        "bird-flap": f"{LA}/秋末的舞蹈 小鸟拍翅膀音效.wav",
        "rain-ground": f"{LA}/秋末的舞蹈 雨点地上.wav",
        "rain-hand": f"{LA}/秋末的舞蹈 雨点手上.wav",
        "song": f"{LA}/秋末的舞曲  歌曲完整.wav",
        "full-guided": f"{LA}/秋末的舞蹈 完整版活动 带人声引导.wav",
    },
}

LN = "loudnorm=I=-16:TP=-1.5:LRA=11"

def convert(theme, cid, rel):
    src = os.path.join(ROOT, rel)
    out = f"{OUT}/{theme}/{cid}.m4a"
    if not os.path.exists(src):
        # Sources come and go in the shared folder; a file converted earlier stays usable.
        return f"skip {theme}/{cid}  (source not in the folder, keeping the converted file)" if os.path.exists(out) else f"MISSING {theme}/{cid}  ({rel})"
    if os.path.exists(out) and os.path.getmtime(out) > os.path.getmtime(src): return f"skip {theme}/{cid}"
    p = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", src, "-af", f"{LN}:print_format=json", "-f", "null", "-"], capture_output=True, text=True)
    m = json.loads(re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", p.stderr).group(0))
    af = (f"{LN}:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}"
          f":measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true,aresample=44100,aformat=sample_fmts=fltp:channel_layouts=stereo")
    r = subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", src, "-af", af, "-ac", "2", "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", out], capture_output=True, text=True)
    if r.returncode: return f"FAIL {theme}/{cid}: {r.stderr.strip().splitlines()[-1] if r.stderr else r.returncode}"
    return f"ok   {theme}/{cid}  {m['input_i']} LUFS -> -16"

if __name__ == "__main__":
    only = set(sys.argv[2:])
    jobs = [(t, c, r) for t, files in FILES.items() if not only or t in only for c, r in files.items()]
    for t in {t for t, _, _ in jobs}: os.makedirs(f"{OUT}/{t}", exist_ok=True)
    with ThreadPoolExecutor(max_workers=os.cpu_count() or 4) as ex:
        for line in ex.map(lambda j: convert(*j), jobs): print(line, flush=True)
