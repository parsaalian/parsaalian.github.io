---
layout: default
title: Papers
permalink: /papers/
---

<h1 class="page-title">Papers</h1>

{% assign papers_by_year = site.data.papers | group_by_exp: "paper", "paper.year | plus: 0" | sort: "name" | reverse %}
{% for year in papers_by_year %}
<h2 class="label year-head">{{ year.name }}</h2>
<div class="papers">
  {% for paper in year.items %}
    {% include paper.html paper=paper hide_year=true %}
  {% endfor %}
</div>
{% endfor %}
