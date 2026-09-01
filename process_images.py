from PIL import Image

def remove_white_bg(input_path, output_path, threshold=240):
    img = Image.open(input_path).convert('RGBA')
    datas = img.getdata()
    
    newData = []
    for item in datas:
        if item[0] > threshold and item[1] > threshold and item[2] > threshold:
            newData.append((255, 255, 255, 0))
        else:
            newData.append(item)
            
    img.putdata(newData)
    img.save(output_path, 'PNG')

remove_white_bg(r'C:\Users\shrut\.gemini\antigravity\brain\3318d399-fa36-4f45-bb3d-b1a10fad4f30\.user_uploaded\media_1788238255851.png', 'assets/tharani-logo.png')
remove_white_bg(r'C:\Users\shrut\.gemini\antigravity\brain\3318d399-fa36-4f45-bb3d-b1a10fad4f30\.user_uploaded\media_1788238300469.png', 'assets/tharani-signature.png')
