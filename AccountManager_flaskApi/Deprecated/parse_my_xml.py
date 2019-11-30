# import xml.etree.cElementTree as et
from glob import glob

data_path = "C:\\Users\\J\\OneDrive\\Account_Manager\\Julien"
list_of_files = glob(data_path + '/*2018.content')

class event_class:
    def __init__(self, desc):
        self.description=desc
        self.amount=''
        self.date=''
    def toStr(self):
        return self.date + ',' + self.description + ',' + self.amount

def get_row_value(row):
    return row[row.find('>')+1:row.find('</')]

month_events = {}
for file_path in list_of_files:
    with open(file_path, 'r') as content_file:
        content = content_file.read()

    month_id = file_path[-12:-8] + '_'
    
    events=[]
    content = content.split('\n')
    parsing_started = False
    current_month = ''
    for row in content:
        if current_month==''  and row.find('label')>=0:
            current_month = get_row_value(row)
            month_id += current_month
            if month_id not in month_events:
                month_events[month_id]=[]
        if parsing_started:
            if row.find('</group>')>=0:
                break
            else:
                if row.find('description')>=0:
                    evt = event_class(get_row_value(row))
                    events.append(evt)
                elif row.find('amount')>=0:
                    events[len(events)-1].amount=get_row_value(row)
                elif row.find('date')>=0:
                    events[len(events)-1].date=get_row_value(row)
        if row.find('Amex Gold')>=0: #start parsing
            parsing_started = True
            print('parsing_started', month_id)

    month_events[month_id].append(events)

output_content='month,date,description,amount'
for month in month_events:
    month_events[month] = sorted(month_events[month], key=lambda x: len(x), reverse=True)[0]
    # print(month, len(month_events[month]))
    for event in month_events[month]:
        output_content += '\n' + month + ',' + event.toStr()

file_path="C:\\Users\\J\\OneDrive\\Account_Manager\\Julien\\amex.csv"
f = open(file_path, 'w')
f.write(output_content)
f.close()


# for event in events:
#     print(event.toStr())


# parsedXML = et.parse("C:\\Users\\J\\OneDrive\\Account_Manager\\Julien\\test.xml")
# for node in parsedXML.getroot():
#     acc_name = node.find('name')
#     print(acc_name.text)
#     if acc_name.text=='Santander_current':
#         current_month=node.find('currentMonth')
#         print(current_month)
#         groups=current_month.find('groups')
#         for group in groups:
#             group_name=group.find('name')
#             print(group_name.text)
#             if group_name.text=='Amex UK':
#                 events=group.find('events')
#                 print(events)
#                 for event in events:
#                     desc=event.find('description')
#                     print(desc.text)