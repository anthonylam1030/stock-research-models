from pathlib import Path
p=Path(__file__).parent;d=p/'dist'
html=(d/'index.html').read_text()
html=html.replace('<link rel="stylesheet" href="style.css">','<style>'+(d/'style.css').read_text()+'</style>')
for n in ['data.js','model.js','app.js']:html=html.replace(f'<script src="{n}"></script>','<script>'+(d/n).read_text()+'</script>')
html=html.replace('<a class="button" href="shipping-sensitivity-report.html" download>下載離線HTML報告</a>','<button onclick="window.print()">列印報告</button>')
(d/'shipping-sensitivity-report.html').write_text(html)
out=Path('/workspace/scratch/c2ab6da1326a/outputs/shipping-peer-site');out.mkdir(parents=True,exist_ok=True)
(out/'shipping-sensitivity-report.html').write_text(html)
print(out/'shipping-sensitivity-report.html')
