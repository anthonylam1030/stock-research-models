import json,pathlib
R=pathlib.Path('/workspace/scratch/c2ab6da1326a');P=pathlib.Path(__file__).parent
c=json.loads((R/'cosco_data.json').read_text());e=json.loads((R/'peers_europe.json').read_text());a=json.loads((R/'peers_asia.json').read_text())
cos=[]
for r in c['annual'][:5]:
 cos.append({'year':int(r['period']),'revenue':r['revenue'],'profit':r['profit_attributable'],'profitLabel':'歸母盈利','cfo':r['CFO'],'icf':r['investing_CF'],'capex':r['capex_cash'],'leasePaid':r['lease_financing_cash_payment'],'cash':r['cash_equiv'],'debt':r['interest_debt_full'],'cashNet':r['net_cash'],'netCash':r['net_cash'],'assets':r['totalassets'],'liabilities':r['total_liabilities'],'shares':r['shares_actual_bn'],'cfoPs':r['CFO']/r['shares_actual_bn'],'icfPs':r['investing_CF']/r['shares_actual_bn'],'fcf':r['FCF_after_lease_cash_payment'],'volume':sum(x['volume_mteu'] for x in r['routes'].values()),'rate':r['international_USD_per_TEU']})
annualurls=['https://hold.coscoshipping.com/cms_files/jcms1/web32/site/attach/0/db9f0ebfb5e14c54ada630141fe7c889.pdf','https://hold.coscoshipping.com/cms_files/filemanager/1631/attach/20243/F07451D7107A64DCFF94E78C17680C65.pdf','https://hold.coscoshipping.com/cms_files/filemanager/1631/attach/20253/4AECD90D2D47D2E3A9DF2BBFBF03F2C5.pdf','https://hold.coscoshipping.com/cms_files/filemanager/1631/attach/20262/58343CCBB88C2741D7A476F6B31B5672.pdf']
companies=[{'id':'cosco','name':'中遠海控','ticker':'1919.HK / 601919','currency':'RMB','annual':cos,'sources':annualurls,'notes':'含東方海外及碼頭。集運成本含內貿與供應鏈。淨現金已扣含租賃及股東貸款的帶息債。','moat':'雙品牌、聯盟航線、箱管採購與碼頭網絡形成規模門檻；仍欠同航線同燃油口徑的成本領先證據。'}]
for id,name in [('maersk','Maersk'),('hapag','Hapag-Lloyd')]:
 records=[r for r in e['records'] if r['company']==name and r['period'].isdigit()]
 rows=[]
 for r in records:
  cash=r.get('cash_and_equivalents',r.get('cash_and_bank_balances'))
  debt=r.get('interest_bearing_debt_including_leases')
  rows.append({'year':int(r['period']),'revenue':r['revenue']/1000,'profit':(r.get('attributable_net_profit') if r.get('attributable_net_profit') is not None else r['group_net_profit'])/1000,'profitLabel':'歸母盈利' if r.get('attributable_net_profit') is not None else '集團淨盈利，非已核實歸母','cfo':r['cfo']/1000,'icf':r['investing_cash_flow']/1000 if r.get('investing_cash_flow') is not None else None,'capex':r['cash_capex']/1000 if r.get('cash_capex') is not None else None,'cash':cash/1000 if cash is not None else None,'debt':debt/1000 if debt is not None else None,'cashNet':(cash-debt)/1000 if cash is not None and debt is not None else None,'netCash':None,'volume':r.get('volume_teu_million'),'rate':r.get('realized_freight_usd_per_teu'),'cfoPs':r.get('cfo_per_share_reported_usd'),'icfPs':None,'fcf':r.get('reported_fcf')/1000 if r.get('reported_fcf') is not None else None,'assets':None,'liabilities':None})
 src=list(dict.fromkeys(s['url'] for r in records for s in r['sources']))
 companies.append({'id':id,'name':name,'ticker':'MAERSK A/B' if id=='maersk' else 'HLAG.DE','currency':'USD','annual':rows,'sources':src,'notes':'集團含物流與碼頭，敏感性僅Ocean。公司FCF與海控定義不完全相同。定存期限未逐項核實，不稱統一淨現金。2026船舶折舊年限改變須另作調整。' if id=='maersk' else '主要集運及碼頭。淨現金公司口徑含基金等資產，與現金扣债不同。盈利表為集團淨盈利，未代作歸母EPS。','moat':'端到端物流、碼頭及Gemini網絡提供整合能力；Ocean價格仍受航運供需約束。' if id=='maersk' else 'Gemini網絡及運量增長屬競爭資產；準班與降本為公司主張，未等同永久超額利潤。'})
for id,company in zip(['evergreen','yangming'],a['companies']):
 rows=[]
 for r in company['annual']:
  prepaid=r.get('equipment_land_building_prepaid_cash',r.get('equipment_prepaid_cash'))
  capex=sum(r.get(k,0) for k in ['ppe_cash_capex','intangible_cash_capex','investment_property_cash_capex'])+(prepaid or 0)
  rows.append({'year':r['year'],'revenue':r['revenue']/1000,'profit':r['profit']/1000,'profitLabel':'歸母盈利','cfo':r['cfo']/1000,'icf':r['investing_cf']/1000,'capex':capex/1000,'leasePaid':r['lease_principal_paid']/1000,'fcf':(r['cfo']-capex-r['lease_principal_paid'])/1000,'cash':r['cash_equivalents']/1000,'debt':r['debt_including_lease']/1000,'cashNet':(r['cash_equivalents']-r['debt_including_lease'])/1000,'netCash':None,'volume':r.get('liftings_m_teu'),'rate':None,'shares':None,'cfoPs':None,'icfPs':None,'assets':None,'liabilities':None})
 src=list(dict.fromkeys(a['sources'][r['source']]['url'] for r in company['annual']))
 companies.append({'id':id,'name':'長榮海運' if id=='evergreen' else '陽明海運','ticker':company['ticker'],'currency':'TWD','annual':rows,'sources':src,'notes':'2023收購改變合併範圍；貨量為取整披露。FCF已扣造船設備預付款及租賃本金。定存期限未核實，統一淨現金不填。' if id=='evergreen' else '純運費與集團營收不同；利息收入影響集團盈利。對沖呈列的租賃負債已計入債務，FCF扣預付款及租賃本金。','moat':'船隊規模及Ocean Alliance網絡形成服務門檻；資本開支及預付款會消耗現金。' if id=='evergreen' else '集運網絡及資產負債表緩衝可支持低谷經營；需區分航運利潤與利息收入。'})
base=c['annual'][4]
shares=json.loads((R/'share_data.json').read_text())['records']
for cid,s in zip(['evergreen','yangming','hapag'],shares):
 co=next(x for x in companies if x['id']==cid); row=co['annual'][-1]
 row.update(shares=s['ordinary_shares_period_end']/1e9,liabilityRatio=s['liabilities_to_assets_pct']/100)
 cf=s.get('supplemental_usd_cashflow',s)
 row.update(cfoPs=cf['cfo_per_share'],icfPs=cf['investing_cash_flow_per_share'])
 co['sources'].append(s['source_url'])
 if cid!='hapag':row.update(assets=s['total_assets_million']/1000,liabilities=s['total_liabilities_million']/1000)
model={'cosco':base,'annualElasticity':0.804340745506918,'maersk':{'ebit':1.386,'rateRevenue':29.634,'cost':28.684,'volume':25.884,'label':'Ocean EBIT USD十億元'},'hapag':{'ebit':1.007,'rateRevenue':1376*13.486/1000,'cost':1328*13.486/1000,'volume':13.486,'label':'集運 EBIT USD十億元'},'evergreen':{'ebit':74.123480,'rateRevenue':379.068627,'cost':379.068627-74.123480,'volume':10.8,'label':'集團 EBIT TWD十億元；收入代理測試'},'yangming':{'ebit':14.991236,'rateRevenue':144.046342,'cost':153.358391-14.991236,'volume':None,'label':'集運營業利益 TWD十億元'}}
latest=[{'name':'海控','period':'2026H1','revenue':c['annual'][5]['revenue'],'profit':c['annual'][5]['profit_attributable'],'currency':'RMB','note':'半年不可直接與全年比較'}]
for r in e['records']:
 if r['period']=='2026H1':latest.append({'name':r['company'],'period':'2026H1','revenue':r['revenue']/1000,'profit':(r.get('attributable_net_profit') if r.get('attributable_net_profit') is not None else r['group_net_profit'])/1000,'currency':'USD','note':'Hapag為集團淨盈利；Maersk船舶折舊年限改變提高EBIT'})
latest.append({'name':'陽明','period':'2026H1','revenue':84.58,'profit':7.17,'currency':'TWD','note':'官方公告取整，長榮同期尚未核實，不混入'})
data={'asOf':'2026-10-01','companies':companies,'model':model,'latest':latest,'quarter':json.loads((R/'operating_data.json').read_text()),'costHalf':json.loads((R/'outputs/shipping1919-v3/validation.json').read_text())['half_costs'],'indices':json.loads((R/'indices.json').read_text())['annual']}
data['model']['coscoShippingEBIT']=37.808292
data['model']['cosco'].pop('provenance',None)
(P/'dist').mkdir(exist_ok=True)
(P/'dist/data.js').write_text('window.SHIPPING_DATA='+json.dumps(data,ensure_ascii=False,separators=(',',':'))+';\n')
print([(c['name'],c['annual'][-1]['profit'],c['annual'][-1]['cashNet'],c['annual'][-1]['fcf']) for c in companies])
