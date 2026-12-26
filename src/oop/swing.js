import {J, F} from './kit.js'
const pad=(s,n)=>s.split('\n').map(l=>l?' '.repeat(n)+l:'').join('\n')
const render=`static void arrange(java.awt.Container parent) {
    parent.doLayout();
    for (java.awt.Component child : parent.getComponents()) {
        if (child instanceof java.awt.Container) arrange((java.awt.Container) child);
    }
}

static BufferedImage preview(JComponent panel, int w, int h) {
    panel.setSize(w, h);
    arrange(panel);
    BufferedImage image = new BufferedImage(w, h, BufferedImage.TYPE_INT_RGB);
    Graphics g = image.getGraphics();
    try {
        g.setColor(Color.WHITE);
        g.fillRect(0, 0, w, h);
        panel.printAll(g);
    } finally {
        g.dispose();
    }
    try {
        File file = new File(System.getProperty("lab.dir", "."), "preview.png");
        ImageIO.setUseCache(false);
        ImageIO.write(image, "png", file);
        return image;
    } catch (IOException e) {
        throw new IllegalStateException("不能保存预览", e);
    }
}`
// Run real component operations on the EDT. Finish the frame before returning to the runner.
// Each exercise focuses on its own component code. The separate project displays a native JFrame.
export function swing(body,peers='',input='',args='',params='',extras=''){
 const main=(input?input+'\n':'')+`SwingUtilities.invokeAndWait(new Runnable() {
    @Override
    public void run() {
        build(${args});
    }
});`
 const members='static void build('+params+') {\n'+pad(body,4)+'\n}'+
   (extras?'\n\n'+extras:'')+(/\bpreview\(/.test(body+peers+extras)?'\n\n// 课堂支架，将组件实际绘制到预览图中。\n'+render:'')
 return J(main,members,peers,'checked')
}
export const small=`JPanel panel = new JPanel(new FlowLayout(FlowLayout.CENTER, 12, 24));
panel.setBackground(new Color(241, 245, 252));`
export const title=`JLabel title = new JLabel("学习记录");
title.setForeground(new Color(33, 60, 107));
title.setFont(new Font(Font.DIALOG, Font.BOLD, 18));`
export const button=`JButton button = new JButton("确认");
button.setFocusPainted(false);`
