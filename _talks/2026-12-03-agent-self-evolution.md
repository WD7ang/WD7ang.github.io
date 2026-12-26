---
title: "Agent Self-Evolution: The Potential and Limits of RSI in Research and Practice"
title_zh: "Agent 自进化：从研究与实践看 RSI 的可能与边界"
date: 2026-12-03
organizers:
  - name: Hugging Face
    url: https://huggingface.co/
    logo: /images/talks/hugging-face.svg
  - name: ModelScope
    name_zh: ModelScope 魔搭社区
    url: https://www.modelscope.cn/
    logo: /images/modelscope-wechat.png
  - name: 机智流
    url: https://www.ai-insight.org/
    logo: /images/jizhiliu-logo.png
  - name: OMDSH Community
    name_zh: OMDSH 社区
    url: https://omdsh.dev/en/
    url_zh: https://omdsh.dev/
    logo: /images/talks/omdsh.png
link: https://weixin.qq.com/sph/AmiuvWglmY
link_label: Replay
link_label_zh: 回放
reflections: true
reflection_post: harness-rsi
excerpt: "A discussion of recursive self-improvement (RSI) in AI agents."
---

I joined a discussion of what recursive self-improvement (RSI) can achieve in agents and where its limits lie.

## Reflections {#reflections}

Suppose an agent fixes a bug after four hints. Did it get better at debugging, or did we get better at giving hints? I’d look at the first test it writes in a different project. If an empty input tripped it up last time, does it now check for that case without being asked?

{% include harness-rsi/reflection.html lang="en" %}

<section lang="zh-CN">
  <h2 id="reflections-zh">交流随想</h2>
  <p>假设我们给了智能体四次提示，它终于修好了一个 bug。是它更会调试了，还是我们更会给提示了？我更想看看它换个项目后写的第一个测试。如果上次是空输入让它栽了跟头，这次不用人提醒，它会不会先拿空输入试一试？</p>
  {% include harness-rsi/reflection.html lang="zh-CN" %}
</section>
