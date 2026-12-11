---
layout: default
title: Research
weight: 1
group: research
---

I am a Ph.D. candidate in Computer Software Engineering from University of British Columbia under the supervision of Dr. Ali Mesbah. My research focuses on utilizing large language models (LLMs) and deep learning techniques to automate the End-to-End (E2E) software testing process. In 2025, I co-founded <a href="https://detektra.ai/" target="_blank">Detektra</a>, a startup built on this research.

---

### News

<table style="margin-bottom: 15px">
  <tr>
    <td style="vertical-align: top;">Oct,&nbsp;2025</td>
    <td>
    🏆 <a href="https://detektra.ai/" target="_blank">Detektra</a> received an NSERC Idea to Innovation (I2I) grant.
    </td>
  </tr>
  <tr>
    <td style="vertical-align: top;">Jun,&nbsp;2025</td>
    <td>
    🚀 My advisor Dr. Ali Mesbah and I founded <a href="https://detektra.ai/" target="_blank">Detektra</a>, to turn our research on E2E testing into a product.
    </td>
  </tr>
  <tr>
    <td style="vertical-align: top;">Jun,&nbsp;2025</td>
    <td>
    📄 Our preprint <a href="https://arxiv.org/abs/2506.04161" target="_blank">VISCA</a> is out on arXiv.
    </td>
  </tr>
  <tr>
    <td style="vertical-align: top;">Apr,&nbsp;2025</td>
    <td>
    🎙️ I gave a talk at <a href="https://conf.researchr.org/home/icse-2025" target="_blank">ICSE 2025</a> on <a href="https://www.computer.org/csdl/proceedings-article/icse/2025/056900a678/251mGE6xELC" target="_blank">AutoE2E</a>.
    </td>
  </tr>
  <tr>
    <td style="vertical-align: top;">Jan,&nbsp;2025</td>
    <td>
    🧑🏻‍💻 I was invited to review articles for <a href="https://www.computer.org/csdl/journal/ts" target="_blank">Transactions on Software Engineering</a>.
    </td>
  </tr>
  <tr>
    <td style="vertical-align: top;">Jan,&nbsp;2025</td>
    <td>
    🎉🎉 Our paper <a href="https://www.computer.org/csdl/proceedings-article/icse/2025/056900a774/251mHFJwMwg" target="_blank">Flakidock</a> got accepted at <a href="https://conf.researchr.org/home/icse-2025" target="_blank">ICSE 2025</a>!
    </td>
  </tr>
  <tr>
    <td style="vertical-align: top;">Oct,&nbsp;2024</td>
    <td>
    🎉🎉 Our paper <a href="https://www.computer.org/csdl/proceedings-article/icse/2025/056900a678/251mGE6xELC" target="_blank">AutoE2E</a> got accepted at <a href="https://conf.researchr.org/home/icse-2025" target="_blank">ICSE 2025</a>!
    </td>
  </tr>
  <tr>
    <td style="vertical-align: top;">Oct,&nbsp;2024</td>
    <td>
    🙏🏻 I successfully passed my PhD qualifying exam. Thanks to my advisor Dr. Ali Mesbah for everything.
    </td>
  </tr>
  <tr>
    <td style="vertical-align: top;">Sep,&nbsp;2024</td>
    <td>
    🎙️ I gave a talk at <a href="https://conf.researchr.org/home/issta-2024" target="_blank">ISSTA 2024</a> on <a href="https://dl.acm.org/doi/abs/10.1145/3650212.3680332" target="_blank">Automated Web Form Testing</a>.
    </td>
  </tr>
  <tr>
    <td style="vertical-align: top;">May,&nbsp;2024</td>
    <td>
    🎉🎉 Our paper <a href="https://dl.acm.org/doi/abs/10.1145/3650212.3680332" target="_blank">FormNexus</a> got accepted at <a href="https://conf.researchr.org/home/issta-2024" target="_blank">ISSTA 2024</a>!
    </td>
  </tr>
</table>

---

### Projects
{% assign research = site.data.projects | where_exp: "project", "project.side == nil" %}
{% include projects.html data=research %}

### Side Projects
{% assign side = site.data.projects | where_exp: "project", "project.side" %}
{% include projects.html data=side %}
