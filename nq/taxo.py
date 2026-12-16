# (paper, system, topic) -> (new system, new topic) using keyword rules on the OLD topic text
R=[
# (keyword list, system, topic)
(['oesophag','dysphagia','gerd','gord','dyspepsia'],'Gastrointestinal tract','Oesophagus: dysphagia, GERD & Barrett'),
(['peptic','h. pylori','oesophagus & stomach'],'Gastrointestinal tract','Peptic ulcer & H. pylori'),
(['upper gi'],'Gastrointestinal tract','Upper GI bleeding'),
(['lower gi','gi bleeding'],'Gastrointestinal tract','Lower GI bleeding & anorectal'),
(['diarrhoea','dysentery','amoeb'],'Gastrointestinal tract','Diarrhoea, dysentery & GI infections'),
(['constipation','irritable bowel'],'Gastrointestinal tract','Constipation, IBS & malabsorption'),
(['malabsorption','coeliac'],'Gastrointestinal tract','Coeliac disease & malabsorption'),
(['inflammatory bowel'],'Gastrointestinal tract','Inflammatory bowel disease'),
(['gi cancers'],'Gastrointestinal tract','GI cancers'),
(['acute pancreatitis','pancreas'],'Pancreas & gallbladder','Acute pancreatitis'),
(['chronic pancreatitis','pancreatic tumours'],'Pancreas & gallbladder','Chronic pancreatitis & pancreatic tumours'),
(['gallstones'],'Pancreas & gallbladder','Gallstones, cholecystitis & cholangitis'),
(['acute hepatitis','viral hepatitis','acute liver failure','acute medical'],'Liver','Acute hepatitis & liver failure'),
(['chronic hepatitis'],'Liver','Chronic hepatitis B, C & D'),
(['alcoholic','autoimmune hepatitis','mash'],'Liver','Alcoholic, autoimmune & fatty liver disease'),
(['cirrhosis','ascites'],'Liver','Cirrhosis, ascites & portal hypertension'),
(['jaundice','biliary','autoimmune & biliary'],'Liver','Jaundice, cholestasis & biliary disease'),
(['wilson','haemochromatosis','metabolic & genetic'],'Liver','Wilson disease & haemochromatosis'),
(['liver abscess','hepatic misc'],'Liver','Liver abscess, tumours & other'),
(['shock'],'Critical care','Shock & sepsis'),
(['ards','pulmonary oedema','respiratory failure'],'Critical care','ARDS & acute pulmonary oedema'),
(['heat stroke'],'Critical care','Heat stroke & other emergencies'),
(['organophosphate'],'Poisoning & envenomation','Organophosphate & pesticide poisoning'),
(['envenomation','snake'],'Poisoning & envenomation','Snake bite & envenomation'),
(['paracetamol','salicylate'],'Poisoning & envenomation','Paracetamol & salicylate poisoning'),
(['opioid','poisoning general'],'Poisoning & envenomation','Opioids, sedatives & other drugs'),
(['black stone'],'Poisoning & envenomation','Aluminium phosphide & other poisons'),
(['delirium','falls'],'Geriatrics','Falls, delirium & dementia'),
(['ageing','elderly','polypharmacy','hypothermia','osteoporosis and pressure'],'Geriatrics','Ageing, polypharmacy & other geriatric problems'),
(['chromosom','down','klinefelter','trinucleotide'],'Genetics','Chromosomal disorders'),
(['inheritance','marfan','single-gene'],'Genetics','Inheritance & single-gene disorders'),
]
P1_RESP=[
(['pneumonia','respiratory infections'],'Pneumonia & respiratory infections'),
(['copd'],'COPD'),
(['asthma'],'Asthma'),
(['lung cancer','carcinoma of the lung'],'Lung cancer'),
(['tuberculosis','pulmonary tb'],'Pulmonary tuberculosis'),
(['pleural','pneumothorax'],'Pleural effusion & pneumothorax'),
(['bronchiectasis','cystic fibrosis','lung abscess'],'Bronchiectasis, cystic fibrosis & lung abscess'),
(['interstitial','ild','spirometry'],'Interstitial lung disease & lung function'),
(['embolism'],'Pulmonary embolism & hypertension'),
(['respiratory failure'],'Respiratory failure, ABG & oxygen'),
(['dyspnoea','haemoptysis','cough'],'Approach to dyspnoea, cough & haemoptysis'),
]
P2=[
('Blood',[(['iron'],'Iron deficiency anaemia'),(['megaloblastic'],'Megaloblastic anaemia'),(['haemoly'],'Haemolytic anaemias'),(['aplastic'],'Aplastic anaemia & haemoglobinopathies'),(['itp','haemophilia','dic','coagulation'],'Platelet & bleeding disorders'),(['transfusion'],'Transfusion & its complications'),(['thrombolytics','anticoag'],'Anticoagulants & thrombolytics')],'Haematology'),
('Bleeding disorders',[([''],'Platelet & bleeding disorders')],'Haematology'),
('Haematological malignancy',[(['acute leuk'],'Acute leukaemia'),(['chronic leuk','leukaemias'],'Chronic leukaemias & myeloproliferative disorders'),(['lymphoma'],'Lymphoma & myeloma'),(['mds','emergenc'],'MDS & oncological emergencies')],'Oncology (blood cancers)'),
('Musculoskeletal & rheumatology',[(['sle','mctd','systemic sclerosis'],'SLE & connective tissue diseases'),(['rheumatoid'],'Rheumatoid arthritis'),(['vasculitis'],'Vasculitis'),(['gout'],'Gout & crystal arthropathy'),(['spondylo'],'Spondyloarthropathies'),(['osteoporosis','osteomalacia','metabolic bone'],'Osteoporosis, osteomalacia & Paget disease'),(['osteoarthritis'],'Osteoarthritis & joint disease')],'Rheumatology'),
('Infectious diseases',[(['malaria'],'Malaria'),(['typhoid','puo','sepsis'],'Typhoid, sepsis & PUO'),(['covid','dengue','rabies','hiv'],'Viral infections: HIV, dengue, COVID & rabies'),(['sexually'],'Sexually transmitted infections'),(['tropical','leishmania','hydatid','antimicrobial'],'Tropical, parasitic & other infections')],'Infectious diseases'),
('Endocrine & metabolic',[(['diabetes mellitus','type 1','drugs & management'],'Diabetes: diagnosis & treatment'),(['acute complications'],'Diabetes: acute complications'),(['chronic complications'],'Diabetes: chronic complications'),(['hypoglycaemia'],'Hypoglycaemia'),(['dyslipid','obesity'],'Dyslipidaemia & obesity'),(['thyroid','adrenal'],'Thyroid & adrenal disease'),(['pituitary'],'Pituitary disease'),(['calcium','metabolic and bone'],'Calcium, bone & electrolytes'),(['men,','neuroendocrine'],'MEN & neuroendocrine tumours')],'Endocrine & metabolic'),
]
def map_q(p,s,t):
    tl=t.lower(); sl=s.lower()
    if p==1:
        if sl=='pulmonology' or sl=='respiratory':
            for ks,nt in P1_RESP:
                if any(k in tl for k in ks): return 'Respiratory',nt
            return 'Respiratory','Approach to dyspnoea, cough & haemoptysis'
        # critical care first (shock etc.) when system is Critical Care or topic mentions shock
        for ks,ns,nt in R:
            if any(k in tl for k in ks):
                # avoid 'down' matching wrongly
                return ns,nt
        return None
    for sysname,rules,ns in P2:
        if s==sysname:
            for ks,nt in rules:
                if any(k in tl for k in ks): return ns,nt
    return None
